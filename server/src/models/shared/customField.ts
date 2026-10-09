import { Schema } from 'mongoose';

/**
 * Admin-defined free-form field attached to any entity.
 * Lets staff capture attributes we did not model explicitly
 * (e.g. "Serving temperature: Hot", "Region of origin: Punjab").
 */
export interface ICustomField {
  label: string;
  value: string;
}

export const customFieldSchema = new Schema<ICustomField>(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, default: '', trim: true },
  },
  { _id: false },
);
