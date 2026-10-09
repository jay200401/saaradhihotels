import { Schema, model, Types, Document } from 'mongoose';
import { ICustomField, customFieldSchema } from './shared/customField';

export const PACKAGE_CUISINE_TYPES = ['VEG', 'NON_VEG', 'BOTH'] as const;
export type PackageCuisineType = (typeof PACKAGE_CUISINE_TYPES)[number];

export const SERVICE_STYLES = ['BUFFET', 'PLATED', 'LIVE_COUNTERS'] as const;
export type ServiceStyle = (typeof SERVICE_STYLES)[number];

export interface IBanquetPackageTemplate extends Document {
  hallId?: Types.ObjectId;
  name: string;
  description?: string;
  perHeadPrice: number;
  minGuests?: number;
  cuisineType: PackageCuisineType;
  serviceStyle: ServiceStyle;
  courseCount?: number;
  includedItems: string[];
  liveCounters: string[];
  desserts: string[];
  beveragesIncluded: boolean;
  notes?: string;
  isActive: boolean;
  customFields: ICustomField[];
  createdAt: Date;
  updatedAt: Date;
}

const banquetPackageTemplateSchema = new Schema<IBanquetPackageTemplate>(
  {
    hallId: { type: Schema.Types.ObjectId, ref: 'BanquetHall' },
    name: { type: String, required: true, trim: true },
    description: String,
    perHeadPrice: { type: Number, required: true, min: 0 },
    minGuests: Number,
    cuisineType: { type: String, enum: PACKAGE_CUISINE_TYPES, default: 'BOTH' },
    serviceStyle: { type: String, enum: SERVICE_STYLES, default: 'BUFFET' },
    courseCount: Number,
    includedItems: { type: [String], default: [] },
    liveCounters: { type: [String], default: [] },
    desserts: { type: [String], default: [] },
    beveragesIncluded: { type: Boolean, default: false },
    notes: String,
    isActive: { type: Boolean, default: true },
    customFields: { type: [customFieldSchema], default: [] },
  },
  { timestamps: true },
);

export const BanquetPackageTemplate = model<IBanquetPackageTemplate>(
  'BanquetPackageTemplate',
  banquetPackageTemplateSchema,
);
