import { Schema, model, Document } from 'mongoose';
import { ICustomField, customFieldSchema } from './shared/customField';

export interface IMenuCategory extends Document {
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  sortOrder: number;
  isActive: boolean;
  customFields: ICustomField[];
  createdAt: Date;
  updatedAt: Date;
}

const menuCategorySchema = new Schema<IMenuCategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: String,
    imageUrl: String,
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    customFields: { type: [customFieldSchema], default: [] },
  },
  { timestamps: true },
);

export const MenuCategory = model<IMenuCategory>('MenuCategory', menuCategorySchema);
