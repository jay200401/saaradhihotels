import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { ApiError } from '../utils/ApiError';
import { User } from '../models/User';
import { sanitizeUser, changePassword as changePasswordSvc } from '../services/auth.service';
import { Types } from 'mongoose';

export const getMe = catchAsync(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) throw ApiError.notFound('User not found');
  res.json({ data: sanitizeUser(user) });
});

export const updateMe = catchAsync(async (req: Request, res: Response) => {
  const user = await User.findByIdAndUpdate(req.user!.id, req.body, { new: true });
  if (!user) throw ApiError.notFound('User not found');
  res.json({ data: sanitizeUser(user) });
});

export const changePassword = catchAsync(async (req: Request, res: Response) => {
  await changePasswordSvc(req.user!.id, req.body.currentPassword, req.body.newPassword);
  res.json({ data: { success: true } });
});

export const listAddresses = catchAsync(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) throw ApiError.notFound('User not found');
  res.json({ data: user.addresses });
});

export const addAddress = catchAsync(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) throw ApiError.notFound('User not found');
  // First address is always the default; otherwise only if explicitly requested.
  const makeDefault = req.body.isDefault || user.addresses.length === 0;
  if (makeDefault) user.addresses.forEach((a) => { a.isDefault = false; });
  user.addresses.push({ ...req.body, isDefault: makeDefault });
  await user.save();
  res.status(201).json({ data: user.addresses[user.addresses.length - 1] });
});

export const updateAddress = catchAsync(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) throw ApiError.notFound('User not found');
  const address = user.addresses.id(req.params.id);
  if (!address) throw ApiError.notFound('Address not found');
  if (req.body.isDefault) user.addresses.forEach((a) => { a.isDefault = a._id.equals(address._id); });
  Object.assign(address, req.body);
  await user.save();
  res.json({ data: address });
});

export const deleteAddress = catchAsync(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) throw ApiError.notFound('User not found');
  const address = user.addresses.id(req.params.id);
  if (!address) throw ApiError.notFound('Address not found');
  address.deleteOne();
  await user.save();
  res.status(204).send();
});

export const setDefaultAddress = catchAsync(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) throw ApiError.notFound('User not found');
  const address = user.addresses.id(req.params.id);
  if (!address) throw ApiError.notFound('Address not found');
  user.addresses.forEach((a) => { a.isDefault = a._id.equals(address._id); });
  await user.save();
  res.json({ data: user.addresses });
});

export const listWishlist = catchAsync(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id).populate('favorites');
  if (!user) throw ApiError.notFound('User not found');
  res.json({ data: user.favorites });
});

export const addToWishlist = catchAsync(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) throw ApiError.notFound('User not found');
  const menuItemId = new Types.ObjectId(req.body.menuItemId);
  if (!user.favorites.some((id) => id.equals(menuItemId))) {
    user.favorites.push(menuItemId);
    await user.save();
  }
  res.status(201).json({ data: user.favorites });
});

export const removeFromWishlist = catchAsync(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) throw ApiError.notFound('User not found');
  user.favorites = user.favorites.filter((id) => id.toString() !== req.params.menuItemId) as typeof user.favorites;
  await user.save();
  res.status(204).send();
});

export const listPaymentMethods = catchAsync(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) throw ApiError.notFound('User not found');
  res.json({ data: user.paymentMethods });
});

export const addPaymentMethod = catchAsync(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) throw ApiError.notFound('User not found');
  if (req.body.isDefault) user.paymentMethods.forEach((m) => { m.isDefault = false; });
  user.paymentMethods.push(req.body);
  await user.save();
  res.status(201).json({ data: user.paymentMethods[user.paymentMethods.length - 1] });
});

export const deletePaymentMethod = catchAsync(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) throw ApiError.notFound('User not found');
  const method = user.paymentMethods.id(req.params.id);
  if (!method) throw ApiError.notFound('Payment method not found');
  method.deleteOne();
  await user.save();
  res.status(204).send();
});
