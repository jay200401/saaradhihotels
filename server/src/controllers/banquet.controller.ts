import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { ApiError } from '../utils/ApiError';
import { BanquetHall } from '../models/BanquetHall';
import { BanquetBooking } from '../models/BanquetBooking';
import { BanquetInquiry } from '../models/BanquetInquiry';
import { BanquetPackageTemplate } from '../models/BanquetPackageTemplate';
import * as banquetService from '../services/banquet.service';

export const listHalls = catchAsync(async (_req: Request, res: Response) => {
  const halls = await BanquetHall.find({ isActive: true }).sort({ name: 1 });
  res.json({ data: halls });
});

export const getHall = catchAsync(async (req: Request, res: Response) => {
  const hall = await BanquetHall.findOne({ slug: req.params.slug, isActive: true });
  if (!hall) throw ApiError.notFound('Banquet hall not found');
  res.json({ data: hall });
});

export const listPackages = catchAsync(async (req: Request, res: Response) => {
  const { hallSlug } = req.query as { hallSlug?: string };
  const filter: Record<string, unknown> = { isActive: true };
  if (hallSlug) {
    const hall = await BanquetHall.findOne({ slug: hallSlug, isActive: true });
    if (hall) filter.$or = [{ hallId: hall._id }, { hallId: null }, { hallId: { $exists: false } }];
  }
  const packages = await BanquetPackageTemplate.find(filter).sort({ perHeadPrice: 1 });
  res.json({ data: packages });
});

export const getQuote = catchAsync(async (req: Request, res: Response) => {
  const quote = await banquetService.computeQuote(req.body);
  res.json({ data: quote });
});

export const createBooking = catchAsync(async (req: Request, res: Response) => {
  const booking = await banquetService.createBanquetBooking({ ...req.body, userId: req.user?.id });
  res.status(201).json({ data: booking });
});

export const listMyBookings = catchAsync(async (req: Request, res: Response) => {
  const bookings = await BanquetBooking.find({ userId: req.user!.id }).sort({ date: -1 });
  res.json({ data: bookings });
});

export const cancelBooking = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const booking = await BanquetBooking.findById(req.params.id);
  if (!booking) throw ApiError.notFound('Banquet booking not found');
  if (booking.userId?.toString() !== req.user.id) throw ApiError.forbidden();
  const updated = await banquetService.setBookingStatus(req.params.id, 'CANCELLED', req.user.id);
  res.json({ data: updated });
});

export const createInquiry = catchAsync(async (req: Request, res: Response) => {
  const inquiry = await BanquetInquiry.create({ ...req.body, userId: req.user?.id });
  res.status(201).json({ data: inquiry });
});

export const listMyInquiries = catchAsync(async (req: Request, res: Response) => {
  const inquiries = await BanquetInquiry.find({ userId: req.user!.id }).sort({ createdAt: -1 });
  res.json({ data: inquiries });
});
