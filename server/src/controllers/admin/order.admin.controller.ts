import { Request, Response } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { ApiError } from '../../utils/ApiError';
import * as orderService from '../../services/order.service';
import { getPagination, paginatedResponse } from '../../utils/pagination';
import { Order } from '../../models/Order';

export const listOrders = catchAsync(async (req: Request, res: Response) => {
  const pagination = getPagination(req, 50, 200);
  const { orders, total } = await orderService.adminListOrders({
    status: req.query.status as string,
    orderType: req.query.type as string,
    date: req.query.date as string,
    ...pagination,
  });
  res.json(paginatedResponse(orders, total, pagination));
});

export const updateStatus = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const order = await orderService.updateOrderStatus(req.params.id, req.body.status, req.body.note, req.user.id);
  res.json({ data: order });
});

export const assignDelivery = catchAsync(async (req: Request, res: Response) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');
  order.timeline.push({ status: order.status, at: new Date(), note: `Assigned to delivery staff ${req.body.deliveryStaffId}` });
  await order.save();
  res.json({ data: order });
});
