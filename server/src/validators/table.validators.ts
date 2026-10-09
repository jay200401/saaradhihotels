import { z } from 'zod';

const customFieldSchema = z.object({ label: z.string().min(1), value: z.string().optional().default('') });

export const tableCreateSchema = z.object({
  body: z.object({
    label: z.string().min(1),
    capacity: z.number().int().min(1),
    zone: z.string().min(1),
    isActive: z.boolean().optional(),
    customFields: z.array(customFieldSchema).optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const tableUpdateSchema = z.object({
  body: tableCreateSchema.shape.body.partial(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const idParamSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});
