import { MenuItem } from '../models/MenuItem';
import { ApiError } from '../utils/ApiError';
import { ISettings } from '../models/Settings';
import { OrderType } from '../utils/constants';
import { IOrderItem } from '../models/Order';
import { findValidCoupon, computeDiscount } from './coupon.service';

export interface CartLineInput {
  menuItemId: string;
  variantName?: string;
  addOnNames?: string[];
  specialInstructions?: string;
  quantity: number;
}

export async function buildOrderItems(lines: CartLineInput[]): Promise<IOrderItem[]> {
  if (!lines.length) throw ApiError.badRequest('Cart cannot be empty');

  const orderItems: IOrderItem[] = [];

  for (const line of lines) {
    const item = await MenuItem.findById(line.menuItemId);
    if (!item || !item.isAvailable) {
      throw ApiError.badRequest(`Menu item unavailable: ${line.menuItemId}`);
    }

    let unitPrice = item.basePrice;
    let variantSnapshot: { name: string; priceDelta: number } | undefined;

    if (line.variantName) {
      const variant = item.variants.find((v) => v.name === line.variantName);
      if (!variant) throw ApiError.badRequest(`Invalid variant for item ${item.name}`);
      unitPrice += variant.priceDelta;
      variantSnapshot = { name: variant.name, priceDelta: variant.priceDelta };
    }

    const addOnsSnapshot: { name: string; price: number }[] = [];
    if (line.addOnNames?.length) {
      for (const addOnName of line.addOnNames) {
        const addOn = item.addOns.find((a) => a.name === addOnName);
        if (!addOn) throw ApiError.badRequest(`Invalid add-on for item ${item.name}`);
        unitPrice += addOn.price;
        addOnsSnapshot.push({ name: addOn.name, price: addOn.price });
      }
    }

    if (line.quantity < 1) throw ApiError.badRequest('Quantity must be at least 1');

    orderItems.push({
      menuItemId: item._id,
      nameSnapshot: item.name,
      variantSnapshot,
      addOnsSnapshot,
      specialInstructions: line.specialInstructions?.trim() || undefined,
      quantity: line.quantity,
      unitPrice,
      totalPrice: unitPrice * line.quantity,
    });
  }

  return orderItems;
}

export interface PricingResult {
  subTotal: number;
  tax: number;
  serviceCharge: number;
  packagingFee: number;
  deliveryFee: number;
  discount: number;
  grandTotal: number;
}

export async function computeOrderPricing(params: {
  items: IOrderItem[];
  settings: ISettings;
  orderType: OrderType;
  couponCode?: string;
  userId?: string;
  deliveryPincode?: string;
}): Promise<PricingResult> {
  const { items, settings, orderType, couponCode, userId, deliveryPincode } = params;

  const subTotal = items.reduce((sum, i) => sum + i.totalPrice, 0);

  const taxBase = settings.isTaxInclusive ? 0 : subTotal;
  const tax = Math.round(((taxBase * settings.gstPercent) / 100) * 100) / 100;
  const serviceCharge = Math.round(((subTotal * settings.serviceChargePercent) / 100) * 100) / 100;
  const packagingFee = orderType === 'DINE_IN' ? 0 : settings.packagingFee;

  let deliveryFee = 0;
  if (orderType === 'DELIVERY') {
    const zone = deliveryPincode
      ? settings.deliveryZones.find((z) => z.pincodes.includes(deliveryPincode))
      : undefined;
    if (zone) {
      if (subTotal < zone.minOrderAmount) {
        throw ApiError.badRequest(`Minimum order amount for delivery in this zone is ${zone.minOrderAmount}`);
      }
      deliveryFee =
        zone.freeDeliveryThreshold && subTotal >= zone.freeDeliveryThreshold ? 0 : zone.deliveryFee;
    }
  }

  let discount = 0;
  if (couponCode) {
    const coupon = await findValidCoupon(couponCode, subTotal, orderType, userId);
    discount = computeDiscount(coupon, subTotal);
  }

  const grandTotal = Math.max(0, subTotal + tax + serviceCharge + packagingFee + deliveryFee - discount);

  return {
    subTotal: round2(subTotal),
    tax: round2(tax),
    serviceCharge: round2(serviceCharge),
    packagingFee: round2(packagingFee),
    deliveryFee: round2(deliveryFee),
    discount: round2(discount),
    grandTotal: round2(grandTotal),
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
