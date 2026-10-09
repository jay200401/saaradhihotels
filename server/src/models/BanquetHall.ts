import { Schema, model, Document } from 'mongoose';
import { ICustomField, customFieldSchema } from './shared/customField';

export const VENUE_TYPES = ['INDOOR', 'OUTDOOR', 'ROOFTOP', 'LAWN'] as const;
export type VenueType = (typeof VENUE_TYPES)[number];

export const ALCOHOL_POLICIES = ['NOT_PERMITTED', 'BYO_WITH_PERMIT', 'IN_HOUSE_BAR'] as const;
export type AlcoholPolicy = (typeof ALCOHOL_POLICIES)[number];

export interface IBanquetTimeSlot {
  label: string;
  startTime: string;
  endTime: string;
}

export interface IBanquetHall extends Document {
  name: string;
  slug: string;
  description?: string;
  capacityMin: number;
  capacityMax: number;
  basePrice: number;
  perHeadPrice: number;
  images: string[];
  availableTimeSlots: IBanquetTimeSlot[];
  venueType: VenueType;
  floorAreaSqft?: number;
  parkingCapacity?: number;
  amenities: string[];
  suitedFor: string[];
  decorIncluded: boolean;
  inHouseCateringOnly: boolean;
  alcoholPolicy: AlcoholPolicy;
  securityDepositAmount?: number;
  noiseCutoffTime?: string;
  policies: {
    cancellationPolicy?: string;
    advancePercentageRequired: number;
    notes?: string;
  };
  isActive: boolean;
  customFields: ICustomField[];
  createdAt: Date;
  updatedAt: Date;
}

const timeSlotSchema = new Schema<IBanquetTimeSlot>(
  { label: { type: String, required: true }, startTime: { type: String, required: true }, endTime: { type: String, required: true } },
  { _id: false },
);

const banquetHallSchema = new Schema<IBanquetHall>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: String,
    capacityMin: { type: Number, required: true, min: 0 },
    capacityMax: { type: Number, required: true, min: 1 },
    basePrice: { type: Number, required: true, min: 0 },
    perHeadPrice: { type: Number, required: true, min: 0 },
    images: { type: [String], default: [] },
    availableTimeSlots: { type: [timeSlotSchema], default: [] },
    venueType: { type: String, enum: VENUE_TYPES, default: 'INDOOR' },
    floorAreaSqft: Number,
    parkingCapacity: Number,
    amenities: { type: [String], default: [] },
    suitedFor: { type: [String], default: [] },
    decorIncluded: { type: Boolean, default: false },
    inHouseCateringOnly: { type: Boolean, default: true },
    alcoholPolicy: { type: String, enum: ALCOHOL_POLICIES, default: 'NOT_PERMITTED' },
    securityDepositAmount: Number,
    noiseCutoffTime: String,
    policies: {
      cancellationPolicy: String,
      advancePercentageRequired: { type: Number, default: 25 },
      notes: String,
    },
    isActive: { type: Boolean, default: true },
    customFields: { type: [customFieldSchema], default: [] },
  },
  { timestamps: true },
);

export const BanquetHall = model<IBanquetHall>('BanquetHall', banquetHallSchema);
