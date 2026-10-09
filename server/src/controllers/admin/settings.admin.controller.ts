import { Request, Response } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { getSettings, updateSettings } from '../../services/settings.service';

export const getSettingsAdmin = catchAsync(async (_req: Request, res: Response) => {
  const settings = await getSettings();
  res.json({ data: settings });
});

export const updateSettingsAdmin = catchAsync(async (req: Request, res: Response) => {
  const settings = await updateSettings(req.body);
  res.json({ data: settings });
});
