import { z } from 'zod';

export const createOrderPaymentSchema = z.object({
  body: z.object({ orderId: z.string().min(1) }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const createBanquetPaymentSchema = z.object({
  body: z.object({ bookingId: z.string().min(1), amount: z.number().min(1) }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});
