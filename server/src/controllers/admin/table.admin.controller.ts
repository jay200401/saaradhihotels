import { Request, Response } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { ApiError } from '../../utils/ApiError';
import { Table } from '../../models/Table';

export const listTables = catchAsync(async (_req: Request, res: Response) => {
  const tables = await Table.find().sort({ zone: 1, label: 1 });
  res.json({ data: tables });
});

export const createTable = catchAsync(async (req: Request, res: Response) => {
  const table = await Table.create(req.body);
  res.status(201).json({ data: table });
});

export const updateTable = catchAsync(async (req: Request, res: Response) => {
  const table = await Table.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!table) throw ApiError.notFound('Table not found');
  res.json({ data: table });
});

export const deleteTable = catchAsync(async (req: Request, res: Response) => {
  const table = await Table.findByIdAndDelete(req.params.id);
  if (!table) throw ApiError.notFound('Table not found');
  res.status(204).send();
});
