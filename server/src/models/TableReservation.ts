import { Schema, model, Types, Document } from 'mongoose';
import { RESERVATION_STATUSES, ReservationStatus } from '../utils/constants';

export interface ITableReservation extends Document {
  userId?: Types.ObjectId;
  guestName?: string;
  guestPhone?: string;
  partySize: number;
  date: Date;
  startTime: Date;
  durationMinutes: number;
  tableIds: Types.ObjectId[];
  status: ReservationStatus;
  notes?: string;
  waitlistPosition?: number;
  linkedOrderId?: Types.ObjectId;
  createdBySource: 'ONLINE' | 'PHONE' | 'WALK_IN';
  createdAt: Date;
  updatedAt: Date;
}

const tableReservationSchema = new Schema<ITableReservation>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    guestName: String,
    guestPhone: String,
    partySize: { type: Number, required: true, min: 1 },
    date: { type: Date, required: true },
    startTime: { type: Date, required: true },
    durationMinutes: { type: Number, required: true, default: 90 },
    tableIds: [{ type: Schema.Types.ObjectId, ref: 'Table' }],
    status: { type: String, enum: RESERVATION_STATUSES, default: 'PENDING' },
    notes: String,
    waitlistPosition: Number,
    linkedOrderId: { type: Schema.Types.ObjectId, ref: 'Order' },
    createdBySource: { type: String, enum: ['ONLINE', 'PHONE', 'WALK_IN'], default: 'ONLINE' },
  },
  { timestamps: true },
);

tableReservationSchema.index({ date: 1, status: 1 });
tableReservationSchema.index({ userId: 1, date: -1 });

export const TableReservation = model<ITableReservation>('TableReservation', tableReservationSchema);
