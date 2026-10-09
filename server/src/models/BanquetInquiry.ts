import { Schema, model, Types, Document } from 'mongoose';
import { BANQUET_INQUIRY_STATUSES, BanquetInquiryStatus } from '../utils/constants';

export interface IBanquetInquiry extends Document {
  name: string;
  email: string;
  phone: string;
  preferredDate?: Date;
  preferredTimeSlotLabel?: string;
  guestEstimate: number;
  message?: string;
  status: BanquetInquiryStatus;
  linkedBookingId?: Types.ObjectId;
  userId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const banquetInquirySchema = new Schema<IBanquetInquiry>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    preferredDate: Date,
    preferredTimeSlotLabel: String,
    guestEstimate: { type: Number, required: true, min: 1 },
    message: String,
    status: { type: String, enum: BANQUET_INQUIRY_STATUSES, default: 'NEW' },
    linkedBookingId: { type: Schema.Types.ObjectId, ref: 'BanquetBooking' },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

banquetInquirySchema.index({ status: 1, createdAt: -1 });

export const BanquetInquiry = model<IBanquetInquiry>('BanquetInquiry', banquetInquirySchema);
