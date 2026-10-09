import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { catchAsync } from '../../utils/catchAsync';
import { ApiError } from '../../utils/ApiError';
import { BanquetHall } from '../../models/BanquetHall';
import { BanquetPackageTemplate } from '../../models/BanquetPackageTemplate';
import { BanquetBooking } from '../../models/BanquetBooking';
import { BanquetInquiry } from '../../models/BanquetInquiry';
import * as banquetService from '../../services/banquet.service';

// Halls
export const listHalls = catchAsync(async (_req: Request, res: Response) => {
  const halls = await BanquetHall.find().sort({ name: 1 });
  res.json({ data: halls });
});

export const createHall = catchAsync(async (req: Request, res: Response) => {
  const hall = await BanquetHall.create(req.body);
  res.status(201).json({ data: hall });
});

export const updateHall = catchAsync(async (req: Request, res: Response) => {
  const hall = await BanquetHall.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!hall) throw ApiError.notFound('Hall not found');
  res.json({ data: hall });
});

export const deleteHall = catchAsync(async (req: Request, res: Response) => {
  const hall = await BanquetHall.findByIdAndDelete(req.params.id);
  if (!hall) throw ApiError.notFound('Hall not found');
  res.status(204).send();
});

// Package templates
export const listPackages = catchAsync(async (_req: Request, res: Response) => {
  const packages = await BanquetPackageTemplate.find().sort({ perHeadPrice: 1 });
  res.json({ data: packages });
});

export const createPackage = catchAsync(async (req: Request, res: Response) => {
  const pkg = await BanquetPackageTemplate.create(req.body);
  res.status(201).json({ data: pkg });
});

export const updatePackage = catchAsync(async (req: Request, res: Response) => {
  const pkg = await BanquetPackageTemplate.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!pkg) throw ApiError.notFound('Package not found');
  res.json({ data: pkg });
});

export const deletePackage = catchAsync(async (req: Request, res: Response) => {
  const pkg = await BanquetPackageTemplate.findByIdAndDelete(req.params.id);
  if (!pkg) throw ApiError.notFound('Package not found');
  res.status(204).send();
});

// Bookings
export const listBookings = catchAsync(async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.date) {
    const start = new Date(req.query.date as string);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    filter.date = { $gte: start, $lt: end };
  }
  const bookings = await BanquetBooking.find(filter)
    .populate('hallId', 'name slug')
    .populate('userId', 'name email phone')
    .sort({ date: -1 });
  res.json({ data: bookings });
});

export const updateBookingStatus = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const booking = await banquetService.setBookingStatus(req.params.id, req.body.status, req.user.id, req.body.note);
  res.json({ data: booking });
});

export const updateChecklist = catchAsync(async (req: Request, res: Response) => {
  const booking = await BanquetBooking.findById(req.params.id);
  if (!booking) throw ApiError.notFound('Booking not found');

  if (req.body.itemId) {
    const item = booking.internalChecklist.id(req.body.itemId);
    if (!item) throw ApiError.notFound('Checklist item not found');
    if (typeof req.body.done === 'boolean') {
      item.done = req.body.done;
      item.doneAt = req.body.done ? new Date() : undefined;
      item.doneByUserId = req.user ? new Types.ObjectId(req.user.id) : undefined;
    }
  } else if (req.body.label) {
    booking.internalChecklist.push({ label: req.body.label, done: false });
  }

  await booking.save();
  res.json({ data: booking });
});

// Inquiries
export const listInquiries = catchAsync(async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = {};
  if (req.query.status) filter.status = req.query.status;
  const inquiries = await BanquetInquiry.find(filter).sort({ createdAt: -1 });
  res.json({ data: inquiries });
});

export const updateInquiryStatus = catchAsync(async (req: Request, res: Response) => {
  const inquiry = await BanquetInquiry.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true },
  );
  if (!inquiry) throw ApiError.notFound('Inquiry not found');
  res.json({ data: inquiry });
});
