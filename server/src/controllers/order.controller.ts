import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { ApiError } from '../utils/ApiError';
import * as orderService from '../services/order.service';
import { getPagination, paginatedResponse } from '../utils/pagination';

export const createOrder = catchAsync(async (req: Request, res: Response) => {
  const order = await orderService.createOrder({ ...req.body, userId: req.user?.id });
  res.status(201).json({ data: order });
});

export const listMyOrders = catchAsync(async (req: Request, res: Response) => {
  const pagination = getPagination(req);
  const { orders, total } = await orderService.listMyOrders(
    req.user!.id,
    pagination.page,
    pagination.limit,
    pagination.skip,
  );
  res.json(paginatedResponse(orders, total, pagination));
});

export const getOrder = catchAsync(async (req: Request, res: Response) => {
  const order = await orderService.getOrderById(req.params.id, req.user?.id);
  res.json({ data: order });
});

export const cancelOrder = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const order = await orderService.cancelOrder(req.params.id, req.user.id, req.user.id);
  res.json({ data: order });
});

export const reorder = catchAsync(async (req: Request, res: Response) => {
  const existing = await orderService.getOrderById(req.params.id, req.user?.id);
  const order = await orderService.createOrder({
    userId: req.user?.id,
    orderType: existing.orderType,
    items: existing.items.map((i) => ({
      menuItemId: i.menuItemId.toString(),
      variantName: i.variantSnapshot?.name,
      addOnNames: i.addOnsSnapshot?.map((a) => a.name),
      specialInstructions: i.specialInstructions,
      quantity: i.quantity,
    })),
  });
  res.status(201).json({ data: order });
});
