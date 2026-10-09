import { Schema, model, Types, Document } from 'mongoose';
import { ICustomField, customFieldSchema } from './shared/customField';

export interface IMenuItemVariant {
  name: string;
  priceDelta: number;
}

export interface IMenuItemAddOn {
  name: string;
  price: number;
}

export interface IMenuItemNutrition {
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}

export interface IMenuItem extends Document {
  categoryId: Types.ObjectId;
  name: string;
  slug: string;
  description?: string;
  basePrice: number;
  variants: IMenuItemVariant[];
  addOns: IMenuItemAddOn[];
  tags: string[];
  imageUrl?: string;
  gallery: string[];
  ingredients: string[];
  cookingSteps: string[];
  allergens: string[];
  spiceLevel: number; // 0 = none, 1 = mild, 2 = medium, 3 = hot
  serves?: number;
  nutrition?: IMenuItemNutrition;
  chefNote?: string;
  customFields: ICustomField[];
  isAvailable: boolean;
  preparationTimeMinutes?: number;
  isRecommended: boolean;
  isCombo: boolean;
  ratingAverage: number;
  ratingCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const variantSchema = new Schema<IMenuItemVariant>(
  { name: { type: String, required: true }, priceDelta: { type: Number, required: true, default: 0 } },
  { _id: false },
);

const addOnSchema = new Schema<IMenuItemAddOn>(
  { name: { type: String, required: true }, price: { type: Number, required: true, default: 0 } },
  { _id: false },
);

const nutritionSchema = new Schema<IMenuItemNutrition>(
  {
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number,
  },
  { _id: false },
);

const menuItemSchema = new Schema<IMenuItem>(
  {
    categoryId: { type: Schema.Types.ObjectId, ref: 'MenuCategory', required: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: String,
    basePrice: { type: Number, required: true, min: 0 },
    variants: [variantSchema],
    addOns: [addOnSchema],
    tags: { type: [String], default: [] },
    imageUrl: String,
    gallery: { type: [String], default: [] },
    ingredients: { type: [String], default: [] },
    cookingSteps: { type: [String], default: [] },
    allergens: { type: [String], default: [] },
    spiceLevel: { type: Number, default: 0, min: 0, max: 3 },
    serves: Number,
    nutrition: nutritionSchema,
    chefNote: String,
    customFields: { type: [customFieldSchema], default: [] },
    isAvailable: { type: Boolean, default: true },
    preparationTimeMinutes: Number,
    isRecommended: { type: Boolean, default: false },
    isCombo: { type: Boolean, default: false },
    ratingAverage: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

menuItemSchema.index({ categoryId: 1, isAvailable: 1 });
menuItemSchema.index({ name: 'text', description: 'text' });

export const MenuItem = model<IMenuItem>('MenuItem', menuItemSchema);
