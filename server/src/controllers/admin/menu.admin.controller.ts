import { Request, Response } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { ApiError } from '../../utils/ApiError';
import { MenuCategory } from '../../models/MenuCategory';
import { MenuItem } from '../../models/MenuItem';

export const listAllCategories = catchAsync(async (_req: Request, res: Response) => {
  const categories = await MenuCategory.find().sort({ sortOrder: 1 });
  res.json({ data: categories });
});

export const createCategory = catchAsync(async (req: Request, res: Response) => {
  const category = await MenuCategory.create(req.body);
  res.status(201).json({ data: category });
});

export const updateCategory = catchAsync(async (req: Request, res: Response) => {
  const category = await MenuCategory.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!category) throw ApiError.notFound('Category not found');
  res.json({ data: category });
});

export const deleteCategory = catchAsync(async (req: Request, res: Response) => {
  const inUse = await MenuItem.exists({ categoryId: req.params.id });
  if (inUse) throw ApiError.badRequest('Cannot delete category with menu items, reassign or delete items first');
  const category = await MenuCategory.findByIdAndDelete(req.params.id);
  if (!category) throw ApiError.notFound('Category not found');
  res.status(204).send();
});

export const listAllItems = catchAsync(async (_req: Request, res: Response) => {
  const items = await MenuItem.find().populate('categoryId', 'name slug').sort({ createdAt: -1 });
  res.json({ data: items });
});

export const createItem = catchAsync(async (req: Request, res: Response) => {
  const item = await MenuItem.create(req.body);
  res.status(201).json({ data: item });
});

export const updateItem = catchAsync(async (req: Request, res: Response) => {
  const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!item) throw ApiError.notFound('Item not found');
  res.json({ data: item });
});

export const deleteItem = catchAsync(async (req: Request, res: Response) => {
  const item = await MenuItem.findByIdAndDelete(req.params.id);
  if (!item) throw ApiError.notFound('Item not found');
  res.status(204).send();
});

export const setItemAvailability = catchAsync(async (req: Request, res: Response) => {
  const item = await MenuItem.findByIdAndUpdate(
    req.params.id,
    { isAvailable: req.body.isAvailable },
    { new: true },
  );
  if (!item) throw ApiError.notFound('Item not found');
  res.json({ data: item });
});
