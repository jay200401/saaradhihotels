import { z } from 'zod';
import { ORDER_TYPES, ORDER_STATUSES } from '../utils/constants';

const cartLineSchema = z.object({
  menuItemId: z.string().min(1),
  variantName: z.string().optional(),
  addOnNames: z.array(z.string()).optional(),
  specialInstructions: z.string().max(300).optional(),
  quantity: z.number().int().min(1),
});

export const createOrderSchema = z.object({
  body: z.object({
    orderType: z.enum(ORDER_TYPES),
    items: z.array(cartLineSchema).min(1),
    couponCode: z.string().optional(),
    deliveryAddressId: z.string().optional(),
    deliveryInstructions: z.string().optional(),
    deliveryPincode: z.string().optional(),
    scheduledFor: z.string().datetime().optional(),
    tableId: z.string().optional(),
    reservationId: z.string().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const idParamSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const updateOrderStatusSchema = z.object({
  body: z.object({ status: z.enum(ORDER_STATUSES), note: z.string().optional() }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});
