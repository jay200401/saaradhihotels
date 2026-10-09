import { Schema, model, Types, Document } from 'mongoose';
import { LOYALTY_TIERS, LoyaltyTier, ROLES, Role } from '../utils/constants';

export interface IAddress {
  _id: Types.ObjectId;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  coordinates?: { lat: number; lng: number };
  isDefault: boolean;
}

export interface IPaymentMethod {
  _id: Types.ObjectId;
  label: string;
  brand: string;
  last4: string;
  isDefault: boolean;
}

export interface IUser extends Document {
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  roles: Role[];
  addresses: Types.DocumentArray<IAddress>;
  paymentMethods: Types.DocumentArray<IPaymentMethod>;
  loyaltyPoints: number;
  loyaltyTier: LoyaltyTier;
  favorites: Types.ObjectId[];
  marketingConsent: boolean;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const addressSchema = new Schema<IAddress>(
  {
    label: { type: String, required: true },
    line1: { type: String, required: true },
    line2: String,
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    coordinates: {
      lat: Number,
      lng: Number,
    },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true },
);

// Display-only card reference — never store raw PAN/CVV here. Real charges go through
// the payment gateway (see payment.service.ts); this is just a label the user recognises.
const paymentMethodSchema = new Schema<IPaymentMethod>(
  {
    label: { type: String, required: true },
    brand: { type: String, required: true },
    last4: { type: String, required: true, minlength: 4, maxlength: 4 },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true },
);

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
    roles: {
      type: [String],
      enum: Object.values(ROLES),
      default: [ROLES.CUSTOMER],
    },
    addresses: [addressSchema],
    paymentMethods: [paymentMethodSchema],
    loyaltyPoints: { type: Number, default: 0 },
    loyaltyTier: { type: String, enum: LOYALTY_TIERS, default: 'BRONZE' },
    favorites: [{ type: Schema.Types.ObjectId, ref: 'MenuItem' }],
    marketingConsent: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

userSchema.index({ email: 1 });
userSchema.index({ phone: 1 });

export const User = model<IUser>('User', userSchema);
