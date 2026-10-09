import { apiClient } from './client';

export interface MenuCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  sortOrder: number;
}

export interface CustomField {
  label: string;
  value: string;
}

export interface MenuItemNutrition {
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}

export interface MenuItem {
  _id: string;
  categoryId: MenuCategory | string;
  name: string;
  slug: string;
  description?: string;
  basePrice: number;
  variants: { name: string; priceDelta: number }[];
  addOns: { name: string; price: number }[];
  tags: string[];
  imageUrl?: string;
  gallery?: string[];
  ingredients?: string[];
  cookingSteps?: string[];
  allergens?: string[];
  spiceLevel?: number;
  serves?: number;
  nutrition?: MenuItemNutrition;
  chefNote?: string;
  customFields?: CustomField[];
  isAvailable: boolean;
  preparationTimeMinutes?: number;
  isRecommended: boolean;
  isCombo?: boolean;
  ratingAverage: number;
  ratingCount: number;
}

export const menuApi = {
  categories: () =>
    apiClient.get<{ data: MenuCategory[] }>('/menu/categories').then((r) => r.data.data),
  items: (params?: { categorySlug?: string; search?: string; isVeg?: boolean; isRecommended?: boolean }) =>
    apiClient.get<{ data: MenuItem[] }>('/menu/items', { params }).then((r) => r.data.data),
  item: (id: string) =>
    apiClient.get<{ data: MenuItem }>(`/menu/items/${id}`).then((r) => r.data.data),
};
