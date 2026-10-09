import { Request, Response } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { ApiError } from '../../utils/ApiError';
import { Review } from '../../models/Review';

export const listReviews = catchAsync(async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = {};
  if (req.query.rating) filter.rating = Number(req.query.rating);
  if (req.query.date) {
    const start = new Date(req.query.date as string);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    filter.createdAt = { $gte: start, $lt: end };
  }
  const reviews = await Review.find(filter).sort({ createdAt: -1 });
  res.json({ data: reviews });
});

export const flagReview = catchAsync(async (req: Request, res: Response) => {
  const review = await Review.findByIdAndUpdate(req.params.id, { isFlagged: req.body.isFlagged }, { new: true });
  if (!review) throw ApiError.notFound('Review not found');
  res.json({ data: review });
});
