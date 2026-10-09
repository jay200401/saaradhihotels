import { WaitlistEntry, IWaitlistEntry } from '../models/WaitlistEntry';
import { ApiError } from '../utils/ApiError';
import { WaitlistStatus } from '../utils/constants';
import { emitWaitlistUpdate } from '../sockets';

export async function joinWaitlist(input: {
  userId?: string;
  guestName?: string;
  guestPhone?: string;
  partySize: number;
  desiredTime: string;
  notes?: string;
}): Promise<IWaitlistEntry> {
  const lastInLine = await WaitlistEntry.findOne({ status: 'WAITING' }).sort({ position: -1 });
  const position = (lastInLine?.position ?? 0) + 1;

  const entry = await WaitlistEntry.create({
    userId: input.userId,
    guestName: input.guestName,
    guestPhone: input.guestPhone,
    partySize: input.partySize,
    desiredTime: new Date(input.desiredTime),
    position,
    notes: input.notes,
  });

  emitWaitlistUpdate({ waitlistId: entry.id, status: entry.status, position: entry.position });
  return entry;
}

export async function cancelWaitlistEntry(id: string, userId?: string): Promise<IWaitlistEntry> {
  const entry = await WaitlistEntry.findById(id);
  if (!entry) throw ApiError.notFound('Waitlist entry not found');
  if (userId && entry.userId && entry.userId.toString() !== userId) {
    throw ApiError.forbidden('You cannot cancel this waitlist entry');
  }
  entry.status = 'CANCELLED';
  await entry.save();
  emitWaitlistUpdate({ waitlistId: entry.id, status: entry.status });
  return entry;
}

export async function setWaitlistStatus(id: string, status: WaitlistStatus): Promise<IWaitlistEntry> {
  const entry = await WaitlistEntry.findById(id);
  if (!entry) throw ApiError.notFound('Waitlist entry not found');
  entry.status = status;
  await entry.save();
  emitWaitlistUpdate({ waitlistId: entry.id, status: entry.status });
  return entry;
}
