import { z } from 'zod';
import { ORDER_TYPES, COUPON_TYPES } from '../utils/constants';

export const validateCouponSchema = z.object({
  body: z.object({
    code: z.string().min(1),
    cartSubTotal: z.number().min(0),
    orderType: z.enum(ORDER_TYPES),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

const customFieldSchema = z.object({ label: z.string().min(1), value: z.string().optional().default('') });

export const couponCreateSchema = z.object({
  body: z.object({
    code: z.string().min(1),
    type: z.enum(COUPON_TYPES),
    value: z.number().min(0),
    description: z.string().optional(),
    minOrderAmount: z.number().optional(),
    maxDiscountAmount: z.number().optional(),
    validFrom: z.string().datetime(),
    validTo: z.string().datetime(),
    usageLimitGlobal: z.number().optional(),
    usageLimitPerUser: z.number().optional(),
    applicableOrderTypes: z.array(z.enum(ORDER_TYPES)).optional(),
    isActive: z.boolean().optional(),
    customFields: z.array(customFieldSchema).optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const couponUpdateSchema = z.object({
  body: couponCreateSchema.shape.body.partial(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const idParamSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});
