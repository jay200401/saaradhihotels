import { z } from 'zod';
import { RESERVATION_STATUSES } from '../utils/constants';

export const availabilityQuerySchema = z.object({
  body: z.object({}).optional(),
  query: z.object({
    date: z.string().min(8),
    time: z.string().min(4),
    partySize: z.string().regex(/^\d+$/),
    zone: z.string().optional(),
  }),
  params: z.object({}).optional(),
});

export const floorQuerySchema = z.object({
  body: z.object({}).optional(),
  query: z.object({
    date: z.string().min(8),
    time: z.string().min(4),
    partySize: z.string().regex(/^\d+$/).optional(),
  }),
  params: z.object({}).optional(),
});

export const createReservationSchema = z.object({
  body: z.object({
    partySize: z.number().int().min(1),
    date: z.string().min(8),
    time: z.string().min(4),
    zone: z.string().optional(),
    tableId: z.string().optional(),
    durationMinutes: z.number().optional(),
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

export const reservationStatusSchema = z.object({
  body: z.object({ status: z.enum(RESERVATION_STATUSES) }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const assignTablesSchema = z.object({
  body: z.object({ tableIds: z.array(z.string().min(1)).min(1) }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});
