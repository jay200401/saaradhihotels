import { Request, Response } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { WaitlistEntry } from '../../models/WaitlistEntry';
import * as waitlistService from '../../services/waitlist.service';

export const listWaitlist = catchAsync(async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = {};
  if (req.query.date) {
    const start = new Date(req.query.date as string);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    filter.desiredTime = { $gte: start, $lt: end };
  }
  const entries = await WaitlistEntry.find(filter).sort({ position: 1 });
  res.json({ data: entries });
});

export const updateStatus = catchAsync(async (req: Request, res: Response) => {
  const entry = await waitlistService.setWaitlistStatus(req.params.id, req.body.status);
  res.json({ data: entry });
});
