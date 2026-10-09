import { Types } from 'mongoose';
import { Table, ITable } from '../models/Table';
import { TableReservation, ITableReservation } from '../models/TableReservation';
import { ApiError } from '../utils/ApiError';
import { getSettings } from './settings.service';
import { emitReservationUpdate, emitNewReservation } from '../sockets';
import { ReservationStatus } from '../utils/constants';

interface AvailabilityParams {
  date: string;
  time: string;
  partySize: number;
  zone?: string;
  durationMinutes?: number;
}

function buildStartTime(date: string, time: string): Date {
  return new Date(`${date}T${time}:00`);
}

export async function findAvailableTables(params: AvailabilityParams): Promise<ITable[]> {
  const settings = await getSettings();
  const duration = params.durationMinutes ?? settings.reservationDefaultDurationMinutes;
  const startTime = buildStartTime(params.date, params.time);
  const endTime = new Date(startTime.getTime() + duration * 60000);

  const tableFilter: Record<string, unknown> = {
    isActive: true,
    capacity: { $gte: params.partySize },
  };
  if (params.zone) tableFilter.zone = params.zone;

  const candidateTables = await Table.find(tableFilter).sort({ capacity: 1 });
  if (!candidateTables.length) return [];

  const overlapping = await TableReservation.find({
    status: { $in: ['PENDING', 'CONFIRMED'] },
    tableIds: { $in: candidateTables.map((t) => t._id) },
    $expr: {
      $and: [
        { $lt: ['$startTime', endTime] },
        { $gt: [{ $add: ['$startTime', { $multiply: ['$durationMinutes', 60000] }] }, startTime] },
      ],
    },
  });

  const busyTableIds = new Set(
    overlapping.flatMap((r) => r.tableIds.map((id) => id.toString())),
  );

  return candidateTables.filter((t) => !busyTableIds.has(t._id.toString()));
}

export type TableFloorStatus = 'FREE' | 'RESERVED' | 'HELD';

export interface FloorTable {
  _id: string;
  label: string;
  capacity: number;
  zone: string;
  status: TableFloorStatus;
  fitsParty: boolean;
}

export interface FloorStatusParams {
  date: string;
  time: string;
  partySize?: number;
  durationMinutes?: number;
}

/**
 * Returns EVERY active table annotated with its status for the requested slot:
 *  - HELD     → overlapped by a PENDING reservation (awaiting confirmation)
 *  - RESERVED → overlapped by a CONFIRMED reservation
 *  - FREE     → no overlap
 * `fitsParty` flags whether the table can seat the requested party size.
 */
export async function getFloorStatus(params: FloorStatusParams): Promise<FloorTable[]> {
  const settings = await getSettings();
  const duration = params.durationMinutes ?? settings.reservationDefaultDurationMinutes;
  const startTime = buildStartTime(params.date, params.time);
  const endTime = new Date(startTime.getTime() + duration * 60000);
  const partySize = params.partySize ?? 1;

  const tables = await Table.find({ isActive: true }).sort({ zone: 1, capacity: 1, label: 1 });

  const overlapping = await TableReservation.find({
    status: { $in: ['PENDING', 'CONFIRMED'] },
    tableIds: { $in: tables.map((t) => t._id) },
    $expr: {
      $and: [
        { $lt: ['$startTime', endTime] },
        { $gt: [{ $add: ['$startTime', { $multiply: ['$durationMinutes', 60000] }] }, startTime] },
      ],
    },
  });

  const statusByTable = new Map<string, TableFloorStatus>();
  for (const res of overlapping) {
    const mapped: TableFloorStatus = res.status === 'CONFIRMED' ? 'RESERVED' : 'HELD';
    for (const id of res.tableIds) {
      const key = id.toString();
      // CONFIRMED (RESERVED) takes precedence over HELD if a table appears twice
      if (mapped === 'RESERVED' || !statusByTable.has(key)) statusByTable.set(key, mapped);
    }
  }

  return tables.map((t) => ({
    _id: t._id.toString(),
    label: t.label,
    capacity: t.capacity,
    zone: t.zone,
    status: statusByTable.get(t._id.toString()) ?? 'FREE',
    fitsParty: t.capacity >= partySize,
  }));
}

export interface CreateReservationInput {
  userId?: string;
  guestName?: string;
  guestPhone?: string;
  partySize: number;
  date: string;
  time: string;
  zone?: string;
  tableId?: string;
  durationMinutes?: number;
  notes?: string;
  createdBySource?: 'ONLINE' | 'PHONE' | 'WALK_IN';
}

export async function createReservation(input: CreateReservationInput): Promise<ITableReservation> {
  const settings = await getSettings();
  if (!settings.acceptingReservations) {
    throw ApiError.badRequest('We are currently not accepting reservations');
  }

  const startTime = buildStartTime(input.date, input.time);
  const minStart = new Date(Date.now() + settings.reservationLeadTimeMinutes * 60000);
  if (startTime < minStart) {
    throw ApiError.badRequest(`Reservations require at least ${settings.reservationLeadTimeMinutes} minutes lead time`);
  }

  const duration = input.durationMinutes ?? settings.reservationDefaultDurationMinutes;
  const availableTables = await findAvailableTables({
    date: input.date,
    time: input.time,
    partySize: input.partySize,
    zone: input.zone,
    durationMinutes: duration,
  });

  if (!availableTables.length) {
    throw ApiError.conflict('No tables available for this time, consider joining the waitlist');
  }

  // Honour a guest-selected table if it is still free & fits; otherwise auto-assign the smallest fitting table.
  let assignedTable = availableTables[0];
  if (input.tableId) {
    const chosen = availableTables.find((t) => t._id.toString() === input.tableId);
    if (!chosen) {
      throw ApiError.conflict('The table you selected is no longer available, please pick another');
    }
    assignedTable = chosen;
  }

  const reservation = await TableReservation.create({
    userId: input.userId,
    guestName: input.guestName,
    guestPhone: input.guestPhone,
    partySize: input.partySize,
    date: new Date(input.date),
    startTime,
    durationMinutes: duration,
    tableIds: [assignedTable._id],
    status: settings.reservationAutoConfirm ? 'CONFIRMED' : 'PENDING',
    notes: input.notes,
    createdBySource: input.createdBySource ?? 'ONLINE',
  });

  emitReservationUpdate({ reservationId: reservation.id, status: reservation.status });
  emitNewReservation({
    _id: reservation.id,
    guestName: input.guestName,
    guestPhone: input.guestPhone,
    partySize: reservation.partySize,
    startTime: reservation.startTime,
    tableLabel: assignedTable.label,
    status: reservation.status,
  });
  return reservation;
}

export async function cancelReservation(id: string, userId?: string): Promise<ITableReservation> {
  const reservation = await TableReservation.findById(id);
  if (!reservation) throw ApiError.notFound('Reservation not found');
  if (userId && reservation.userId && reservation.userId.toString() !== userId) {
    throw ApiError.forbidden('You cannot cancel this reservation');
  }

  const settings = await getSettings();
  const cutoff = new Date(reservation.startTime.getTime() - settings.reservationCancelCutoffMinutes * 60000);
  if (new Date() > cutoff && reservation.status === 'CONFIRMED') {
    reservation.notes = `${reservation.notes ?? ''} [Late cancellation]`.trim();
  }

  reservation.status = 'CANCELLED';
  await reservation.save();
  emitReservationUpdate({ reservationId: reservation.id, status: reservation.status });
  return reservation;
}

export async function setReservationStatus(id: string, status: ReservationStatus): Promise<ITableReservation> {
  const reservation = await TableReservation.findById(id);
  if (!reservation) throw ApiError.notFound('Reservation not found');
  reservation.status = status;
  await reservation.save();
  emitReservationUpdate({ reservationId: reservation.id, status: reservation.status });
  return reservation;
}

export async function assignTables(id: string, tableIds: string[]): Promise<ITableReservation> {
  const reservation = await TableReservation.findById(id);
  if (!reservation) throw ApiError.notFound('Reservation not found');
  reservation.tableIds = tableIds.map((tid) => new Types.ObjectId(tid));
  if (reservation.status === 'PENDING') reservation.status = 'CONFIRMED';
  await reservation.save();
  emitReservationUpdate({ reservationId: reservation.id, status: reservation.status });
  return reservation;
}
