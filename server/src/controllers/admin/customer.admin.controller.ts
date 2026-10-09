import { Request, Response } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { ApiError } from '../../utils/ApiError';
import { User } from '../../models/User';
import { Order } from '../../models/Order';
import { TableReservation } from '../../models/TableReservation';
import { BanquetBooking } from '../../models/BanquetBooking';
import { Review } from '../../models/Review';
import { getPagination, paginatedResponse } from '../../utils/pagination';

export const listCustomers = catchAsync(async (req: Request, res: Response) => {
  const pagination = getPagination(req, 25, 100);
  const search = req.query.search as string | undefined;
  const filter: Record<string, unknown> = { isDeleted: { $ne: true } };
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }
  const [customers, total] = await Promise.all([
    User.find(filter).select('-passwordHash').sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit),
    User.countDocuments(filter),
  ]);
  res.json(paginatedResponse(customers, total, pagination));
});

export const getCustomerProfile = catchAsync(async (req: Request, res: Response) => {
  const user = await User.findById(req.params.id).select('-passwordHash');
  if (!user) throw ApiError.notFound('Customer not found');

  const [orders, reservations, banquetBookings, reviews] = await Promise.all([
    Order.find({ userId: user.id }).sort({ createdAt: -1 }).limit(20),
    TableReservation.find({ userId: user.id }).sort({ date: -1 }).limit(20),
    BanquetBooking.find({ userId: user.id }).sort({ date: -1 }).limit(20),
    Review.find({ userId: user.id }).sort({ createdAt: -1 }).limit(20),
  ]);

  res.json({ data: { user, orders, reservations, banquetBookings, reviews } });
});
