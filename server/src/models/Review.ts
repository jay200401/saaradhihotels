import { Schema, model, Types, Document } from 'mongoose';

export interface IReview extends Document {
  userId?: Types.ObjectId;
  orderId?: Types.ObjectId;
  menuItemId?: Types.ObjectId;
  rating: number;
  comment?: string;
  isFlagged: boolean;
  createdAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order' },
    menuItemId: { type: Schema.Types.ObjectId, ref: 'MenuItem' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: String,
    isFlagged: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

reviewSchema.index({ menuItemId: 1, createdAt: -1 });

export const Review = model<IReview>('Review', reviewSchema);
