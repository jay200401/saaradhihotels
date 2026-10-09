import { z } from 'zod';

const customFieldSchema = z.object({ label: z.string().min(1), value: z.string().optional().default('') });

export const categoryCreateSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    slug: z.string().min(1),
    description: z.string().optional(),
    imageUrl: z.string().optional(),
    sortOrder: z.number().optional(),
    isActive: z.boolean().optional(),
    customFields: z.array(customFieldSchema).optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const categoryUpdateSchema = z.object({
  body: categoryCreateSchema.shape.body.partial(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

const variantSchema = z.object({ name: z.string().min(1), priceDelta: z.number() });
const addOnSchema = z.object({ name: z.string().min(1), price: z.number().min(0) });
const nutritionSchema = z.object({
  calories: z.number().optional(),
  protein: z.number().optional(),
  carbs: z.number().optional(),
  fat: z.number().optional(),
});

export const itemCreateSchema = z.object({
  body: z.object({
    categoryId: z.string().min(1),
    name: z.string().min(1),
    slug: z.string().min(1),
    description: z.string().optional(),
    basePrice: z.number().min(0),
    variants: z.array(variantSchema).optional(),
    addOns: z.array(addOnSchema).optional(),
    tags: z.array(z.string()).optional(),
    imageUrl: z.string().optional(),
    gallery: z.array(z.string()).optional(),
    ingredients: z.array(z.string()).optional(),
    cookingSteps: z.array(z.string()).optional(),
    allergens: z.array(z.string()).optional(),
    spiceLevel: z.number().int().min(0).max(3).optional(),
    serves: z.number().optional(),
    nutrition: nutritionSchema.optional(),
    chefNote: z.string().optional(),
    customFields: z.array(customFieldSchema).optional(),
    isAvailable: z.boolean().optional(),
    preparationTimeMinutes: z.number().optional(),
    isRecommended: z.boolean().optional(),
    isCombo: z.boolean().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const itemUpdateSchema = z.object({
  body: itemCreateSchema.shape.body.partial(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const itemAvailabilitySchema = z.object({
  body: z.object({ isAvailable: z.boolean() }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const idParamSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});
