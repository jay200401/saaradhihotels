import { Schema, model, Types, Document } from 'mongoose';
import { BANQUET_BOOKING_STATUSES, BanquetBookingStatus, BANQUET_PAYMENT_STATUSES, BanquetPaymentStatus } from '../utils/constants';

export interface IBanquetAddOn {
  name: string;
  price: number;
}

export interface IBanquetChecklistItem {
  label: string;
  done: boolean;
  doneAt?: Date;
  doneByUserId?: Types.ObjectId;
}

export interface IBanquetTimelineEntry {
  status: string;
  at: Date;
  note?: string;
  updatedByUserId?: Types.ObjectId;
}

export interface IBanquetBooking extends Document {
  userId?: Types.ObjectId;
  hallId: Types.ObjectId;
  date: Date;
  timeSlotLabel: string;
  guestCount: number;
  packageName: string;
  packageSnapshot: {
    name: string;
    perHeadPrice: number;
    includedItems: string[];
  };
  addOns: IBanquetAddOn[];
  totalAmount: number;
  advanceAmount: number;
  amountPaid: number;
  paymentStatus: BanquetPaymentStatus;
  status: BanquetBookingStatus;
  notes?: string;
  internalChecklist: Types.DocumentArray<IBanquetChecklistItem>;
  timeline: IBanquetTimelineEntry[];
  createdAt: Date;
  updatedAt: Date;
}

const addOnSchema = new Schema<IBanquetAddOn>(
  { name: { type: String, required: true }, price: { type: Number, required: true } },
  { _id: false },
);

const checklistItemSchema = new Schema<IBanquetChecklistItem>(
  {
    label: { type: String, required: true },
    done: { type: Boolean, default: false },
    doneAt: Date,
    doneByUserId: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { _id: true },
);

const timelineEntrySchema = new Schema<IBanquetTimelineEntry>(
  {
    status: { type: String, required: true },
    at: { type: Date, default: Date.now },
    note: String,
    updatedByUserId: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { _id: false },
);

const banquetBookingSchema = new Schema<IBanquetBooking>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    hallId: { type: Schema.Types.ObjectId, ref: 'BanquetHall', required: true },
    date: { type: Date, required: true },
    timeSlotLabel: { type: String, required: true },
    guestCount: { type: Number, required: true, min: 1 },
    packageName: { type: String, required: true },
    packageSnapshot: {
      name: { type: String, required: true },
      perHeadPrice: { type: Number, required: true },
      includedItems: { type: [String], default: [] },
    },
    addOns: { type: [addOnSchema], default: [] },
    totalAmount: { type: Number, required: true, min: 0 },
    advanceAmount: { type: Number, required: true, min: 0 },
    amountPaid: { type: Number, default: 0 },
    paymentStatus: { type: String, enum: BANQUET_PAYMENT_STATUSES, default: 'PENDING' },
    status: { type: String, enum: BANQUET_BOOKING_STATUSES, default: 'ENQUIRED' },
    notes: String,
    internalChecklist: { type: [checklistItemSchema], default: [] },
    timeline: { type: [timelineEntrySchema], default: [] },
  },
  { timestamps: true },
);

banquetBookingSchema.index({ hallId: 1, date: 1, status: 1 });
banquetBookingSchema.index({ userId: 1, date: -1 });

export const BanquetBooking = model<IBanquetBooking>('BanquetBooking', banquetBookingSchema);
