import { Request, Response } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { ApiError } from '../../utils/ApiError';
import { Coupon } from '../../models/Coupon';

export const listCoupons = catchAsync(async (_req: Request, res: Response) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ data: coupons });
});

export const createCoupon = catchAsync(async (req: Request, res: Response) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ data: coupon });
});

export const updateCoupon = catchAsync(async (req: Request, res: Response) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!coupon) throw ApiError.notFound('Coupon not found');
  res.json({ data: coupon });
});

export const deleteCoupon = catchAsync(async (req: Request, res: Response) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw ApiError.notFound('Coupon not found');
  res.status(204).send();
});
