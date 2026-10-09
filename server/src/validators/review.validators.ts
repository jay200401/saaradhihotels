import { z } from 'zod';

export const createReviewSchema = z.object({
  body: z.object({
    orderId: z.string().optional(),
    menuItemId: z.string().optional(),
    rating: z.number().int().min(1).max(5),
    comment: z.string().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const idParamSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const flagReviewSchema = z.object({
  body: z.object({ isFlagged: z.boolean() }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});
