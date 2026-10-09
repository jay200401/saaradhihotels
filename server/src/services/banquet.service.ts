import { Types } from 'mongoose';
import { BanquetHall } from '../models/BanquetHall';
import { BanquetBooking, IBanquetBooking } from '../models/BanquetBooking';
import { BanquetPackageTemplate } from '../models/BanquetPackageTemplate';
import { ApiError } from '../utils/ApiError';
import { getSettings } from './settings.service';

export interface QuoteInput {
  hallSlug: string;
  date: string;
  timeSlotLabel: string;
  guestCount: number;
  packageName?: string;
  addOnNames?: string[];
}

export interface QuoteResult {
  hall: { id: string; name: string; slug: string };
  guestCount: number;
  basePrice: number;
  perHeadPrice: number;
  packageName?: string;
  packagePerHeadPrice: number;
  addOns: { name: string; price: number }[];
  totalAmount: number;
  advanceAmount: number;
  advancePercentageRequired: number;
}

export async function computeQuote(input: QuoteInput): Promise<QuoteResult> {
  const hall = await BanquetHall.findOne({ slug: input.hallSlug, isActive: true });
  if (!hall) throw ApiError.notFound('Banquet hall not found');

  if (input.guestCount < hall.capacityMin || input.guestCount > hall.capacityMax) {
    throw ApiError.badRequest(`Guest count must be between ${hall.capacityMin} and ${hall.capacityMax}`);
  }

  const slot = hall.availableTimeSlots.find((s) => s.label === input.timeSlotLabel);
  if (!slot) throw ApiError.badRequest('Invalid time slot for this hall');

  let packagePerHeadPrice = 0;
  let packageName: string | undefined;
  if (input.packageName) {
    const pkg = await BanquetPackageTemplate.findOne({ name: input.packageName, isActive: true });
    if (!pkg) throw ApiError.badRequest('Invalid package selected');
    packagePerHeadPrice = pkg.perHeadPrice;
    packageName = pkg.name;
  }

  const addOns: { name: string; price: number }[] = [];
  let addOnTotal = 0;
  // add-ons are restaurant-defined ad hoc for v1; price comes from client-provided catalog validated server-side via settings/menu in future iteration
  if (input.addOnNames?.length) {
    for (const name of input.addOnNames) {
      addOns.push({ name, price: 0 });
    }
  }

  const totalAmount =
    hall.basePrice +
    hall.perHeadPrice * input.guestCount +
    packagePerHeadPrice * input.guestCount +
    addOnTotal;

  const advanceAmount = Math.round((totalAmount * hall.policies.advancePercentageRequired) / 100);

  return {
    hall: { id: hall.id, name: hall.name, slug: hall.slug },
    guestCount: input.guestCount,
    basePrice: hall.basePrice,
    perHeadPrice: hall.perHeadPrice,
    packageName,
    packagePerHeadPrice,
    addOns,
    totalAmount,
    advanceAmount,
    advancePercentageRequired: hall.policies.advancePercentageRequired,
  };
}

export async function checkHallAvailability(hallId: string, date: string, timeSlotLabel: string): Promise<boolean> {
  const conflict = await BanquetBooking.findOne({
    hallId,
    date: new Date(date),
    timeSlotLabel,
    status: { $in: ['HOLD', 'CONFIRMED'] },
  });
  return !conflict;
}

export interface CreateBookingInput {
  userId?: string;
  hallSlug: string;
  date: string;
  timeSlotLabel: string;
  guestCount: number;
  packageName: string;
  addOnNames?: string[];
  notes?: string;
}

export async function createBanquetBooking(input: CreateBookingInput): Promise<IBanquetBooking> {
  const settings = await getSettings();
  if (!settings.acceptingBanquetInquiries) {
    throw ApiError.badRequest('We are currently not accepting banquet bookings');
  }

  const hall = await BanquetHall.findOne({ slug: input.hallSlug, isActive: true });
  if (!hall) throw ApiError.notFound('Banquet hall not found');

  const available = await checkHallAvailability(hall.id, input.date, input.timeSlotLabel);
  if (!available) throw ApiError.conflict('This hall is already booked for the selected date and time slot');

  const quote = await computeQuote({
    hallSlug: input.hallSlug,
    date: input.date,
    timeSlotLabel: input.timeSlotLabel,
    guestCount: input.guestCount,
    packageName: input.packageName,
    addOnNames: input.addOnNames,
  });

  const pkg = await BanquetPackageTemplate.findOne({ name: input.packageName });

  const booking = await BanquetBooking.create({
    userId: input.userId,
    hallId: hall._id,
    date: new Date(input.date),
    timeSlotLabel: input.timeSlotLabel,
    guestCount: input.guestCount,
    packageName: input.packageName,
    packageSnapshot: {
      name: pkg?.name ?? input.packageName,
      perHeadPrice: pkg?.perHeadPrice ?? 0,
      includedItems: pkg?.includedItems ?? [],
    },
    addOns: quote.addOns,
    totalAmount: quote.totalAmount,
    advanceAmount: quote.advanceAmount,
    notes: input.notes,
    status: 'ENQUIRED',
    timeline: [{ status: 'ENQUIRED', at: new Date() }],
  });

  return booking;
}

export async function setBookingStatus(id: string, status: string, updatedByUserId: string, note?: string) {
  const booking = await BanquetBooking.findById(id);
  if (!booking) throw ApiError.notFound('Banquet booking not found');
  booking.status = status as IBanquetBooking['status'];
  booking.timeline.push({
    status,
    at: new Date(),
    note,
    updatedByUserId: new Types.ObjectId(updatedByUserId),
  });
  await booking.save();
  return booking;
}
