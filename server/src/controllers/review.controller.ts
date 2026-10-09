import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { ApiError } from '../utils/ApiError';
import { Review } from '../models/Review';
import { MenuItem } from '../models/MenuItem';

export const createReview = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const review = await Review.create({ ...req.body, userId: req.user.id });

  if (review.menuItemId) {
    const stats = await Review.aggregate([
      { $match: { menuItemId: review.menuItemId } },
      { $group: { _id: '$menuItemId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    if (stats.length) {
      await MenuItem.findByIdAndUpdate(review.menuItemId, {
        ratingAverage: Math.round(stats[0].avg * 10) / 10,
        ratingCount: stats[0].count,
      });
    }
  }

  res.status(201).json({ data: review });
});

export const listItemReviews = catchAsync(async (req: Request, res: Response) => {
  const reviews = await Review.find({ menuItemId: req.params.id, isFlagged: false }).sort({ createdAt: -1 });
  res.json({ data: reviews });
});
