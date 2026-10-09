import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { findValidCoupon, computeDiscount } from '../services/coupon.service';

export const validateCoupon = catchAsync(async (req: Request, res: Response) => {
  const { code, cartSubTotal, orderType } = req.body;
  const coupon = await findValidCoupon(code, cartSubTotal, orderType, req.user?.id);
  const discount = computeDiscount(coupon, cartSubTotal);
  res.json({ data: { code: coupon.code, type: coupon.type, value: coupon.value, discount } });
});
