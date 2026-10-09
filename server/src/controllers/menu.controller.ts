import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { MenuCategory } from '../models/MenuCategory';
import { MenuItem } from '../models/MenuItem';

export const listCategories = catchAsync(async (_req: Request, res: Response) => {
  const categories = await MenuCategory.find({ isActive: true }).sort({ sortOrder: 1 });
  res.json({ data: categories });
});

export const listItems = catchAsync(async (req: Request, res: Response) => {
  const { categorySlug, search, isVeg, isRecommended } = req.query as Record<string, string>;

  const filter: Record<string, unknown> = { isAvailable: true };

  if (categorySlug) {
    const category = await MenuCategory.findOne({ slug: categorySlug });
    filter.categoryId = category ? category._id : null;
  }
  if (search) {
    filter.$text = { $search: search };
  }
  if (isVeg === 'true') filter.tags = 'VEG';
  if (isVeg === 'false') filter.tags = 'NON_VEG';
  if (isRecommended === 'true') filter.isRecommended = true;

  const items = await MenuItem.find(filter).populate('categoryId', 'name slug').sort({ name: 1 });
  res.json({ data: items });
});

export const getItem = catchAsync(async (req: Request, res: Response) => {
  const item = await MenuItem.findById(req.params.id).populate('categoryId', 'name slug');
  if (!item) return res.status(404).json({ error: { message: 'Item not found' } });
  res.json({ data: item });
});
