import { z } from 'zod';

export const updateMeSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    marketingConsent: z.boolean().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const addressSchema = z.object({
  body: z.object({
    label: z.string().min(1),
    line1: z.string().min(1),
    line2: z.string().optional(),
    city: z.string().min(1),
    state: z.string().min(1),
    pincode: z.string().min(3),
    coordinates: z.object({ lat: z.number(), lng: z.number() }).optional(),
    isDefault: z.boolean().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const addressIdParamSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const addressUpdateSchema = z.object({
  body: z.object({
    label: z.string().min(1).optional(),
    line1: z.string().min(1).optional(),
    line2: z.string().optional(),
    city: z.string().min(1).optional(),
    state: z.string().min(1).optional(),
    pincode: z.string().min(3).optional(),
    coordinates: z.object({ lat: z.number(), lng: z.number() }).optional(),
    isDefault: z.boolean().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const wishlistAddSchema = z.object({
  body: z.object({ menuItemId: z.string().min(1) }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const wishlistRemoveSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ menuItemId: z.string().min(1) }),
});

export const paymentMethodSchema = z.object({
  body: z.object({
    label: z.string().min(1),
    brand: z.string().min(1),
    last4: z.string().length(4),
    isDefault: z.boolean().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});
