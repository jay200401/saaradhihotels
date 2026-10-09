import { Request, Response } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { TableReservation } from '../../models/TableReservation';
import * as reservationService from '../../services/reservation.service';

export const listReservations = catchAsync(async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.date) {
    const start = new Date(req.query.date as string);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    filter.date = { $gte: start, $lt: end };
  }
  const reservations = await TableReservation.find(filter)
    .populate('tableIds')
    .populate('userId', 'name email phone')
    .sort({ startTime: 1 });
  res.json({ data: reservations });
});

export const updateStatus = catchAsync(async (req: Request, res: Response) => {
  const reservation = await reservationService.setReservationStatus(req.params.id, req.body.status);
  res.json({ data: reservation });
});

export const assignTables = catchAsync(async (req: Request, res: Response) => {
  const reservation = await reservationService.assignTables(req.params.id, req.body.tableIds);
  res.json({ data: reservation });
});
