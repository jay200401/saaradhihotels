import { Types } from 'mongoose';
import { Order, IOrder } from '../models/Order';
import { User } from '../models/User';
import { Table } from '../models/Table';
import { ApiError } from '../utils/ApiError';
import { OrderStatus, OrderType } from '../utils/constants';
import { buildOrderItems, computeOrderPricing, CartLineInput } from './pricing.service';
import { getSettings } from './settings.service';
import { applyEarnedPoints } from './loyalty.service';
import { emitOrderUpdate, emitNewOrder } from '../sockets';

const CANCEL_WINDOW_MS = 120 * 1000;

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PLACED: ['ACCEPTED', 'CANCELLED'],
  ACCEPTED: ['IN_KITCHEN', 'CANCELLED'],
  IN_KITCHEN: ['READY', 'CANCELLED'],
  READY: ['OUT_FOR_DELIVERY', 'COMPLETED', 'CANCELLED'],
  OUT_FOR_DELIVERY: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

export interface CreateOrderInput {
  userId?: string;
  orderType: OrderType;
  items: CartLineInput[];
  couponCode?: string;
  deliveryAddressId?: string;
  deliveryInstructions?: string;
  deliveryPincode?: string;
  scheduledFor?: string;
  tableId?: string;
  reservationId?: string;
}

export async function createOrder(input: CreateOrderInput): Promise<IOrder> {
  const settings = await getSettings();
  if (!settings.acceptingOnlineOrders) {
    throw ApiError.badRequest('We are currently not accepting online orders');
  }

  const orderItems = await buildOrderItems(input.items);
  const pricing = await computeOrderPricing({
    items: orderItems,
    settings,
    orderType: input.orderType,
    couponCode: input.couponCode,
    userId: input.userId,
    deliveryPincode: input.deliveryPincode,
  });

  let deliveryDetails: IOrder['deliveryDetails'];
  if (input.orderType === 'DELIVERY') {
    if (!input.userId || !input.deliveryAddressId) {
      throw ApiError.badRequest('Delivery address is required for delivery orders');
    }
    const user = await User.findById(input.userId);
    const address = user?.addresses.id(input.deliveryAddressId);
    if (!address) throw ApiError.badRequest('Invalid delivery address');
    deliveryDetails = {
      addressSnapshot: address.toObject() as unknown as Record<string, unknown>,
      instructions: input.deliveryInstructions,
    };
  }

  let dineInDetails: IOrder['dineInDetails'];
  if (input.orderType === 'DINE_IN') {
    if (input.tableId) {
      const table = await Table.findById(input.tableId);
      if (!table) throw ApiError.badRequest('Invalid table');
    }
    dineInDetails = {
      tableId: input.tableId ? (input.tableId as unknown as Types.ObjectId) : undefined,
      reservationId: input.reservationId ? (input.reservationId as unknown as Types.ObjectId) : undefined,
    };
  }

  const order = await Order.create({
    userId: input.userId,
    orderType: input.orderType,
    items: orderItems,
    pricing,
    couponCode: input.couponCode,
    deliveryDetails,
    pickupDetails: input.orderType === 'PICKUP' && input.scheduledFor ? { scheduledTime: new Date(input.scheduledFor) } : undefined,
    dineInDetails,
    scheduledFor: input.scheduledFor ? new Date(input.scheduledFor) : null,
    placedAt: new Date(),
    timeline: [{ status: 'PLACED', at: new Date() }],
  });

  emitOrderUpdate(order.id, { orderId: order.id, status: order.status });

  const customer = input.userId ? await User.findById(input.userId).select('name').lean() : null;
  emitNewOrder({
    _id: order.id,
    orderType: order.orderType,
    itemsCount: order.items.length,
    grandTotal: order.pricing.grandTotal,
    placedAt: order.placedAt,
    customerName: customer?.name,
  });

  return order;
}

export async function listMyOrders(userId: string, page: number, limit: number, skip: number) {
  const [orders, total] = await Promise.all([
    Order.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments({ userId }),
  ]);
  return { orders, total };
}

export async function getOrderById(orderId: string, userId?: string): Promise<IOrder> {
  const order = await Order.findById(orderId);
  if (!order) throw ApiError.notFound('Order not found');
  if (userId && order.userId && order.userId.toString() !== userId) {
    throw ApiError.forbidden('You cannot view this order');
  }
  return order;
}

export async function cancelOrder(orderId: string, userId: string, updatedByUserId?: string): Promise<IOrder> {
  const order = await getOrderById(orderId, userId);
  if (!ALLOWED_TRANSITIONS[order.status].includes('CANCELLED')) {
    throw ApiError.badRequest(`Cannot cancel order in status ${order.status}`);
  }
  if (Date.now() - new Date(order.placedAt).getTime() > CANCEL_WINDOW_MS) {
    throw ApiError.badRequest('Cancellation window (2 minutes) has expired');
  }
  order.status = 'CANCELLED';
  order.timeline.push({
    status: 'CANCELLED',
    at: new Date(),
    updatedByUserId: updatedByUserId ? new Types.ObjectId(updatedByUserId) : undefined,
  });
  await order.save();
  emitOrderUpdate(order.id, { orderId: order.id, status: order.status });
  return order;
}

export async function updateOrderStatus(
  orderId: string,
  nextStatus: OrderStatus,
  note: string | undefined,
  updatedByUserId: string,
): Promise<IOrder> {
  const order = await Order.findById(orderId);
  if (!order) throw ApiError.notFound('Order not found');

  if (!ALLOWED_TRANSITIONS[order.status].includes(nextStatus)) {
    throw ApiError.badRequest(`Cannot transition order from ${order.status} to ${nextStatus}`);
  }

  order.status = nextStatus;
  order.timeline.push({
    status: nextStatus,
    at: new Date(),
    note,
    updatedByUserId: new Types.ObjectId(updatedByUserId),
  });

  if (nextStatus === 'COMPLETED') {
    order.paymentStatus = order.paymentStatus === 'PENDING' ? 'PAID' : order.paymentStatus;
    if (order.userId) {
      const user = await User.findById(order.userId);
      if (user) {
        const settings = await getSettings();
        applyEarnedPoints(user, order.pricing.grandTotal, settings);
        await user.save();
      }
    }
  }

  await order.save();
  emitOrderUpdate(order.id, { orderId: order.id, status: order.status });
  return order;
}

export async function adminListOrders(filter: {
  status?: string;
  orderType?: string;
  date?: string;
  page: number;
  limit: number;
  skip: number;
}) {
  const query: Record<string, unknown> = {};
  if (filter.status) query.status = filter.status;
  if (filter.orderType) query.orderType = filter.orderType;
  if (filter.date) {
    const start = new Date(filter.date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    query.createdAt = { $gte: start, $lt: end };
  }

  const [orders, total] = await Promise.all([
    Order.find(query).populate('userId', 'name email phone').sort({ createdAt: -1 }).skip(filter.skip).limit(filter.limit),
    Order.countDocuments(query),
  ]);
  return { orders, total };
}
