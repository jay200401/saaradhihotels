import { z } from 'zod';
import { WAITLIST_STATUSES } from '../utils/constants';

export const joinWaitlistSchema = z.object({
  body: z.object({
    partySize: z.number().int().min(1),
    desiredTime: z.string().datetime(),
    notes: z.string().optional(),
    guestName: z.string().optional(),
    guestPhone: z.string().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const idParamSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const waitlistStatusSchema = z.object({
  body: z.object({ status: z.enum(WAITLIST_STATUSES) }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});
