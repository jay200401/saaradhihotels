import { Schema, model, Types, Document } from 'mongoose';
import { ORDER_TYPES, OrderType, ORDER_STATUSES, OrderStatus, PAYMENT_STATUSES, PaymentStatus } from '../utils/constants';

export interface IOrderItem {
  menuItemId: Types.ObjectId;
  nameSnapshot: string;
  variantSnapshot?: { name: string; priceDelta: number };
  addOnsSnapshot?: { name: string; price: number }[];
  specialInstructions?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface IOrderPricing {
  subTotal: number;
  tax: number;
  serviceCharge: number;
  packagingFee: number;
  deliveryFee: number;
  discount: number;
  grandTotal: number;
}

export interface IOrderTimelineEntry {
  status: OrderStatus;
  at: Date;
  note?: string;
  updatedByUserId?: Types.ObjectId;
}

export interface IOrder extends Document {
  userId?: Types.ObjectId;
  orderType: OrderType;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  items: IOrderItem[];
  pricing: IOrderPricing;
  couponCode?: string;
  deliveryDetails?: {
    addressSnapshot: Record<string, unknown>;
    instructions?: string;
  };
  pickupDetails?: {
    scheduledTime?: Date;
  };
  dineInDetails?: {
    tableId?: Types.ObjectId;
    reservationId?: Types.ObjectId;
  };
  scheduledFor?: Date | null;
  placedAt: Date;
  timeline: IOrderTimelineEntry[];
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    menuItemId: { type: Schema.Types.ObjectId, ref: 'MenuItem', required: true },
    nameSnapshot: { type: String, required: true },
    variantSnapshot: { name: String, priceDelta: Number },
    addOnsSnapshot: [{ name: String, price: Number }],
    specialInstructions: { type: String },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
  },
  { _id: false },
);

const timelineEntrySchema = new Schema<IOrderTimelineEntry>(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    at: { type: Date, default: Date.now },
    note: String,
    updatedByUserId: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { _id: false },
);

const orderSchema = new Schema<IOrder>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    orderType: { type: String, enum: ORDER_TYPES, required: true },
    status: { type: String, enum: ORDER_STATUSES, default: 'PLACED' },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: 'PENDING' },
    items: { type: [orderItemSchema], required: true },
    pricing: {
      subTotal: { type: Number, required: true },
      tax: { type: Number, required: true },
      serviceCharge: { type: Number, default: 0 },
      packagingFee: { type: Number, default: 0 },
      deliveryFee: { type: Number, default: 0 },
      discount: { type: Number, default: 0 },
      grandTotal: { type: Number, required: true },
    },
    couponCode: String,
    deliveryDetails: {
      addressSnapshot: Schema.Types.Mixed,
      instructions: String,
    },
    pickupDetails: {
      scheduledTime: Date,
    },
    dineInDetails: {
      tableId: { type: Schema.Types.ObjectId, ref: 'Table' },
      reservationId: { type: Schema.Types.ObjectId, ref: 'TableReservation' },
    },
    scheduledFor: { type: Date, default: null },
    placedAt: { type: Date, default: Date.now },
    timeline: { type: [timelineEntrySchema], default: [] },
  },
  { timestamps: true },
);

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1, orderType: 1, createdAt: -1 });

export const Order = model<IOrder>('Order', orderSchema);
