import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { ApiError } from '../utils/ApiError';
import * as waitlistService from '../services/waitlist.service';
import { WaitlistEntry } from '../models/WaitlistEntry';

export const join = catchAsync(async (req: Request, res: Response) => {
  const entry = await waitlistService.joinWaitlist({ ...req.body, userId: req.user?.id });
  res.status(201).json({ data: entry });
});

export const listMine = catchAsync(async (req: Request, res: Response) => {
  const entries = await WaitlistEntry.find({ userId: req.user!.id }).sort({ createdAt: -1 });
  res.json({ data: entries });
});

export const cancel = catchAsync(async (req: Request, res: Response) => {
  const entry = await waitlistService.cancelWaitlistEntry(req.params.id, req.user?.id);
  res.json({ data: entry });
});
