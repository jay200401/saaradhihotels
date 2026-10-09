import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { ApiError } from '../utils/ApiError';
import * as reservationService from '../services/reservation.service';
import { TableReservation } from '../models/TableReservation';

export const getAvailability = catchAsync(async (req: Request, res: Response) => {
  const { date, time, partySize, zone } = req.query as Record<string, string>;
  const tables = await reservationService.findAvailableTables({
    date,
    time,
    partySize: Number(partySize),
    zone,
  });
  res.json({ data: tables });
});

export const getFloor = catchAsync(async (req: Request, res: Response) => {
  const { date, time, partySize } = req.query as Record<string, string>;
  const tables = await reservationService.getFloorStatus({
    date,
    time,
    partySize: partySize ? Number(partySize) : undefined,
  });
  res.json({ data: tables });
});

export const createReservation = catchAsync(async (req: Request, res: Response) => {
  const reservation = await reservationService.createReservation({ ...req.body, userId: req.user?.id });
  res.status(201).json({ data: reservation });
});

export const listMyReservations = catchAsync(async (req: Request, res: Response) => {
  const reservations = await TableReservation.find({ userId: req.user!.id }).sort({ date: -1 });
  res.json({ data: reservations });
});

export const cancelReservation = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const reservation = await reservationService.cancelReservation(req.params.id, req.user.id);
  res.json({ data: reservation });
});
