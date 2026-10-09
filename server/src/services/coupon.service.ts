import { Coupon, ICoupon } from '../models/Coupon';
import { Order } from '../models/Order';
import { ApiError } from '../utils/ApiError';
import { OrderType } from '../utils/constants';

export async function findValidCoupon(
  code: string,
  cartSubTotal: number,
  orderType: OrderType,
  userId?: string,
): Promise<ICoupon> {
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
  if (!coupon) throw ApiError.badRequest('Invalid coupon code');

  const now = new Date();
  if (now < coupon.validFrom || now > coupon.validTo) {
    throw ApiError.badRequest('Coupon is not valid at this time');
  }
  if (coupon.minOrderAmount && cartSubTotal < coupon.minOrderAmount) {
    throw ApiError.badRequest(`Minimum order amount of ${coupon.minOrderAmount} required for this coupon`);
  }
  if (coupon.applicableOrderTypes?.length && !coupon.applicableOrderTypes.includes(orderType)) {
    throw ApiError.badRequest('Coupon not applicable for this order type');
  }
  if (coupon.usageLimitGlobal && coupon.usageCount >= coupon.usageLimitGlobal) {
    throw ApiError.badRequest('Coupon usage limit reached');
  }
  if (coupon.usageLimitPerUser && userId) {
    const usedCount = await Order.countDocuments({ userId, couponCode: coupon.code });
    if (usedCount >= coupon.usageLimitPerUser) {
      throw ApiError.badRequest('You have already used this coupon the maximum number of times');
    }
  }

  return coupon;
}

export function computeDiscount(coupon: ICoupon, subTotal: number): number {
  let discount = coupon.type === 'PERCENT' ? (subTotal * coupon.value) / 100 : coupon.value;
  if (coupon.maxDiscountAmount) discount = Math.min(discount, coupon.maxDiscountAmount);
  return Math.min(discount, subTotal);
}
