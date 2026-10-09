import { Request, Response } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { Order } from '../../models/Order';
import { TableReservation } from '../../models/TableReservation';
import { BanquetBooking } from '../../models/BanquetBooking';

function parseRange(req: Request) {
  const from = req.query.from ? new Date(req.query.from as string) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const to = req.query.to ? new Date(req.query.to as string) : new Date();
  return { from, to };
}

export const dashboardSummary = catchAsync(async (_req: Request, res: Response) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const [todayOrders, todayReservations, todayBanquets, revenueAgg] = await Promise.all([
    Order.find({ createdAt: { $gte: start, $lt: end } }).sort({ createdAt: -1 }),
    TableReservation.find({ date: { $gte: start, $lt: end } }).sort({ startTime: 1 }),
    BanquetBooking.find({ date: { $gte: start, $lt: end }, status: { $ne: 'CANCELLED' } }),
    Order.aggregate([
      { $match: { createdAt: { $gte: start, $lt: end }, status: { $ne: 'CANCELLED' } } },
      { $group: { _id: null, revenue: { $sum: '$pricing.grandTotal' }, count: { $sum: 1 } } },
    ]),
  ]);

  const ordersByStatus = todayOrders.reduce<Record<string, number>>((acc, o) => {
    acc[o.status] = (acc[o.status] ?? 0) + 1;
    return acc;
  }, {});

  const revenue = revenueAgg[0]?.revenue ?? 0;
  const orderCount = revenueAgg[0]?.count ?? 0;

  res.json({
    data: {
      ordersByStatus,
      upcomingReservations: todayReservations,
      todaysBanquetEvents: todayBanquets,
      kpis: {
        totalOrdersToday: orderCount,
        revenueToday: revenue,
        avgOrderValue: orderCount ? Math.round((revenue / orderCount) * 100) / 100 : 0,
        coversToday: todayReservations.reduce((sum, r) => sum + r.partySize, 0),
      },
    },
  });
});

export const revenueReport = catchAsync(async (req: Request, res: Response) => {
  const { from, to } = parseRange(req);
  const groupBy = (req.query.groupBy as string) ?? 'day';
  const dateFormat = groupBy === 'month' ? '%Y-%m' : groupBy === 'week' ? '%Y-%U' : '%Y-%m-%d';

  const data = await Order.aggregate([
    { $match: { createdAt: { $gte: from, $lte: to }, status: { $ne: 'CANCELLED' } } },
    {
      $group: {
        _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
        revenue: { $sum: '$pricing.grandTotal' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({ data });
});

export const topItemsReport = catchAsync(async (req: Request, res: Response) => {
  const { from, to } = parseRange(req);
  const limit = Number(req.query.limit) || 10;

  const data = await Order.aggregate([
    { $match: { createdAt: { $gte: from, $lte: to }, status: { $ne: 'CANCELLED' } } },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.menuItemId',
        name: { $first: '$items.nameSnapshot' },
        quantitySold: { $sum: '$items.quantity' },
        revenue: { $sum: '$items.totalPrice' },
      },
    },
    { $sort: { quantitySold: -1 } },
    { $limit: limit },
  ]);

  res.json({ data });
});

export const noShowReport = catchAsync(async (req: Request, res: Response) => {
  const { from, to } = parseRange(req);

  const [total, noShows] = await Promise.all([
    TableReservation.countDocuments({ date: { $gte: from, $lte: to }, status: { $in: ['COMPLETED', 'NO_SHOW'] } }),
    TableReservation.countDocuments({ date: { $gte: from, $lte: to }, status: 'NO_SHOW' }),
  ]);

  res.json({
    data: { total, noShows, noShowRate: total ? Math.round((noShows / total) * 1000) / 10 : 0 },
  });
});

export const banquetRevenueReport = catchAsync(async (req: Request, res: Response) => {
  const { from, to } = parseRange(req);

  const data = await BanquetBooking.aggregate([
    { $match: { date: { $gte: from, $lte: to }, status: { $in: ['CONFIRMED', 'COMPLETED'] } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
        revenue: { $sum: '$totalAmount' },
        bookings: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({ data });
});
