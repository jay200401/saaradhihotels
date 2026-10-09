import { z } from 'zod';

export const quoteSchema = z.object({
  body: z.object({
    hallSlug: z.string().min(1),
    date: z.string().min(8),
    timeSlotLabel: z.string().min(1),
    guestCount: z.number().int().min(1),
    packageName: z.string().optional(),
    addOnNames: z.array(z.string()).optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const createBookingSchema = z.object({
  body: z.object({
    hallSlug: z.string().min(1),
    date: z.string().min(8),
    timeSlotLabel: z.string().min(1),
    guestCount: z.number().int().min(1),
    packageName: z.string().min(1),
    addOnNames: z.array(z.string()).optional(),
    notes: z.string().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const inquirySchema = z.object({
  body: z.object({
    name: z.string().min(1),
    email: z.string().email(),
    phone: z.string().min(8),
    preferredDate: z.string().optional(),
    preferredTimeSlotLabel: z.string().optional(),
    guestEstimate: z.number().int().min(1),
    message: z.string().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const idParamSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const slugParamSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ slug: z.string().min(1) }),
});

export const packagesQuerySchema = z.object({
  body: z.object({}).optional(),
  query: z.object({ hallSlug: z.string().optional() }),
  params: z.object({}).optional(),
});

const customFieldSchema = z.object({ label: z.string().min(1), value: z.string().optional().default('') });

export const hallCreateSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    slug: z.string().min(1),
    description: z.string().optional(),
    capacityMin: z.number().min(0),
    capacityMax: z.number().min(1),
    basePrice: z.number().min(0),
    perHeadPrice: z.number().min(0),
    images: z.array(z.string()).optional(),
    availableTimeSlots: z
      .array(z.object({ label: z.string(), startTime: z.string(), endTime: z.string() }))
      .optional(),
    venueType: z.enum(['INDOOR', 'OUTDOOR', 'ROOFTOP', 'LAWN']).optional(),
    floorAreaSqft: z.number().optional(),
    parkingCapacity: z.number().optional(),
    amenities: z.array(z.string()).optional(),
    suitedFor: z.array(z.string()).optional(),
    decorIncluded: z.boolean().optional(),
    inHouseCateringOnly: z.boolean().optional(),
    alcoholPolicy: z.enum(['NOT_PERMITTED', 'BYO_WITH_PERMIT', 'IN_HOUSE_BAR']).optional(),
    securityDepositAmount: z.number().optional(),
    noiseCutoffTime: z.string().optional(),
    policies: z
      .object({
        cancellationPolicy: z.string().optional(),
        advancePercentageRequired: z.number().optional(),
        notes: z.string().optional(),
      })
      .optional(),
    isActive: z.boolean().optional(),
    customFields: z.array(customFieldSchema).optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const hallUpdateSchema = z.object({
  body: hallCreateSchema.shape.body.partial(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const packageCreateSchema = z.object({
  body: z.object({
    hallId: z.string().optional(),
    name: z.string().min(1),
    description: z.string().optional(),
    perHeadPrice: z.number().min(0),
    minGuests: z.number().optional(),
    cuisineType: z.enum(['VEG', 'NON_VEG', 'BOTH']).optional(),
    serviceStyle: z.enum(['BUFFET', 'PLATED', 'LIVE_COUNTERS']).optional(),
    courseCount: z.number().optional(),
    includedItems: z.array(z.string()).optional(),
    liveCounters: z.array(z.string()).optional(),
    desserts: z.array(z.string()).optional(),
    beveragesIncluded: z.boolean().optional(),
    notes: z.string().optional(),
    isActive: z.boolean().optional(),
    customFields: z.array(customFieldSchema).optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const packageUpdateSchema = z.object({
  body: packageCreateSchema.shape.body.partial(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const bookingStatusSchema = z.object({
  body: z.object({
    status: z.enum(['ENQUIRED', 'PROPOSAL_SENT', 'HOLD', 'CONFIRMED', 'CANCELLED', 'COMPLETED']),
    note: z.string().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const inquiryStatusSchema = z.object({
  body: z.object({ status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'LOST']) }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const checklistUpdateSchema = z.object({
  body: z.object({
    label: z.string().min(1).optional(),
    itemId: z.string().optional(),
    done: z.boolean().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});
