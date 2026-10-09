import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { ApiError } from '../utils/ApiError';
import { Order } from '../models/Order';
import { BanquetBooking } from '../models/BanquetBooking';
import * as paymentService from '../services/payment.service';
import { logger } from '../config/logger';

export const createOrderPayment = catchAsync(async (req: Request, res: Response) => {
  const order = await Order.findById(req.body.orderId);
  if (!order) throw ApiError.notFound('Order not found');
  const intent = await paymentService.createPaymentIntent({
    referenceId: order.id,
    referenceType: 'ORDER',
    amount: order.pricing.grandTotal,
  });
  res.status(201).json({ data: intent });
});

export const createBanquetPayment = catchAsync(async (req: Request, res: Response) => {
  const booking = await BanquetBooking.findById(req.body.bookingId);
  if (!booking) throw ApiError.notFound('Banquet booking not found');
  const intent = await paymentService.createPaymentIntent({
    referenceId: booking.id,
    referenceType: 'BANQUET',
    amount: req.body.amount,
  });
  res.status(201).json({ data: intent });
});

export const webhook = catchAsync(async (req: Request, res: Response) => {
  const signature = req.headers['x-webhook-signature'] as string | undefined;
  const rawBody = JSON.stringify(req.body);

  if (!paymentService.verifyWebhookSignature(rawBody, signature)) {
    logger.warn('Rejected payment webhook with invalid signature');
    throw ApiError.unauthorized('Invalid webhook signature');
  }

  const { paymentId, transactionId, event } = req.body;

  if (event === 'payment.success') {
    await paymentService.handlePaymentSuccess(paymentId, transactionId, req.body);
  } else if (event === 'payment.refunded') {
    await paymentService.markRefunded(paymentId);
  }

  res.status(200).json({ received: true });
});
