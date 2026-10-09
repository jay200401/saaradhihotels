import { Schema, model, Types, Document } from 'mongoose';
import { PAYMENT_REFERENCE_TYPES, PaymentReferenceType, PAYMENT_LOG_STATUSES, PaymentLogStatus } from '../utils/constants';

export interface IPayment extends Document {
  referenceId: Types.ObjectId;
  referenceType: PaymentReferenceType;
  gateway: string;
  amount: number;
  currency: string;
  status: PaymentLogStatus;
  transactionId?: string;
  rawResponse?: unknown;
  createdAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    referenceId: { type: Schema.Types.ObjectId, required: true },
    referenceType: { type: String, enum: PAYMENT_REFERENCE_TYPES, required: true },
    gateway: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    status: { type: String, enum: PAYMENT_LOG_STATUSES, default: 'CREATED' },
    transactionId: String,
    rawResponse: Schema.Types.Mixed,
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

paymentSchema.index({ referenceId: 1, referenceType: 1 });

export const Payment = model<IPayment>('Payment', paymentSchema);
