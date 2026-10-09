import { Schema, model, Document } from 'mongoose';

export interface IDeliveryZone {
  label: string;
  pincodes: string[];
  deliveryFee: number;
  minOrderAmount: number;
  freeDeliveryThreshold?: number;
}

export interface IOpeningHour {
  day: 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT' | 'SUN';
  open: string;
  close: string;
  closed: boolean;
}

export interface ISettings extends Document {
  restaurantName: string;
  logoUrl?: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
  openingHours: IOpeningHour[];
  blackoutDates: Date[];
  isTaxInclusive: boolean;
  gstPercent: number;
  serviceChargePercent: number;
  packagingFee: number;
  convenienceFee: number;
  deliveryZones: IDeliveryZone[];
  acceptingOnlineOrders: boolean;
  acceptingReservations: boolean;
  acceptingBanquetInquiries: boolean;
  loyaltyPointsPerCurrency: number;
  loyaltyRedemptionCapPercent: number;
  reservationLeadTimeMinutes: number;
  reservationCancelCutoffMinutes: number;
  reservationAutoConfirm: boolean;
  reservationDefaultDurationMinutes: number;
  privacyPolicyText?: string;
  termsText?: string;
  updatedAt: Date;
}

const settingsSchema = new Schema<ISettings>(
  {
    restaurantName: { type: String, required: true, default: 'Saaradhi Restaurant' },
    logoUrl: String,
    contactEmail: String,
    contactPhone: String,
    address: String,
    openingHours: {
      type: [
        {
          day: { type: String, enum: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] },
          open: String,
          close: String,
          closed: { type: Boolean, default: false },
        },
      ],
      default: [],
    },
    blackoutDates: { type: [Date], default: [] },
    isTaxInclusive: { type: Boolean, default: false },
    gstPercent: { type: Number, default: 5 },
    serviceChargePercent: { type: Number, default: 0 },
    packagingFee: { type: Number, default: 20 },
    convenienceFee: { type: Number, default: 0 },
    deliveryZones: {
      type: [
        {
          label: String,
          pincodes: [String],
          deliveryFee: Number,
          minOrderAmount: Number,
          freeDeliveryThreshold: Number,
        },
      ],
      default: [],
    },
    acceptingOnlineOrders: { type: Boolean, default: true },
    acceptingReservations: { type: Boolean, default: true },
    acceptingBanquetInquiries: { type: Boolean, default: true },
    loyaltyPointsPerCurrency: { type: Number, default: 1 },
    loyaltyRedemptionCapPercent: { type: Number, default: 20 },
    reservationLeadTimeMinutes: { type: Number, default: 30 },
    reservationCancelCutoffMinutes: { type: Number, default: 60 },
    reservationAutoConfirm: { type: Boolean, default: true },
    reservationDefaultDurationMinutes: { type: Number, default: 90 },
    privacyPolicyText: String,
    termsText: String,
  },
  { timestamps: { createdAt: false, updatedAt: true } },
);

export const Settings = model<ISettings>('Settings', settingsSchema);
