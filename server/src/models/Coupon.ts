import { Schema, model, Document } from 'mongoose';
import { COUPON_TYPES, CouponType, ORDER_TYPES } from '../utils/constants';
import { ICustomField, customFieldSchema } from './shared/customField';

export interface ICoupon extends Document {
  code: string;
  type: CouponType;
  value: number;
  description?: string;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  validFrom: Date;
  validTo: Date;
  usageLimitGlobal?: number;
  usageLimitPerUser?: number;
  usageCount: number;
  applicableOrderTypes?: string[];
  isActive: boolean;
  customFields: ICustomField[];
  createdAt: Date;
  updatedAt: Date;
}

const couponSchema = new Schema<ICoupon>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: COUPON_TYPES, required: true },
    value: { type: Number, required: true, min: 0 },
    description: String,
    minOrderAmount: Number,
    maxDiscountAmount: Number,
    validFrom: { type: Date, required: true },
    validTo: { type: Date, required: true },
    usageLimitGlobal: Number,
    usageLimitPerUser: Number,
    usageCount: { type: Number, default: 0 },
    applicableOrderTypes: { type: [String], enum: ORDER_TYPES, default: undefined },
    isActive: { type: Boolean, default: true },
    customFields: { type: [customFieldSchema], default: [] },
  },
  { timestamps: true },
);

export const Coupon = model<ICoupon>('Coupon', couponSchema);
