import { Schema, model, Types, Document } from 'mongoose';
import { ICustomField, customFieldSchema } from './shared/customField';

export interface ITable extends Document {
  label: string;
  capacity: number;
  zone: string;
  isActive: boolean;
  restaurantId?: Types.ObjectId;
  customFields: ICustomField[];
  createdAt: Date;
  updatedAt: Date;
}

const tableSchema = new Schema<ITable>(
  {
    label: { type: String, required: true },
    capacity: { type: Number, required: true, min: 1 },
    zone: { type: String, required: true, default: 'INDOOR' },
    isActive: { type: Boolean, default: true },
    restaurantId: { type: Schema.Types.ObjectId },
    customFields: { type: [customFieldSchema], default: [] },
  },
  { timestamps: true },
);

tableSchema.index({ zone: 1, isActive: 1 });

export const Table = model<ITable>('Table', tableSchema);
