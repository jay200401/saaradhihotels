import { Schema, model, Types, Document } from 'mongoose';
import { WAITLIST_STATUSES, WaitlistStatus } from '../utils/constants';

export interface IWaitlistEntry extends Document {
  userId?: Types.ObjectId;
  guestName?: string;
  guestPhone?: string;
  partySize: number;
  desiredTime: Date;
  status: WaitlistStatus;
  position: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const waitlistEntrySchema = new Schema<IWaitlistEntry>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    guestName: String,
    guestPhone: String,
    partySize: { type: Number, required: true, min: 1 },
    desiredTime: { type: Date, required: true },
    status: { type: String, enum: WAITLIST_STATUSES, default: 'WAITING' },
    position: { type: Number, required: true },
    notes: String,
  },
  { timestamps: true },
);

waitlistEntrySchema.index({ desiredTime: 1, status: 1 });

export const WaitlistEntry = model<IWaitlistEntry>('WaitlistEntry', waitlistEntrySchema);
