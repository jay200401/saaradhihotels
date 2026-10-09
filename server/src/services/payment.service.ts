import crypto from 'crypto';
import { Payment } from '../models/Payment';
import { Order } from '../models/Order';
import { BanquetBooking } from '../models/BanquetBooking';
import { ApiError } from '../utils/ApiError';
import { env } from '../config/env';
import { PaymentReferenceType } from '../utils/constants';

/**
 * Gateway integration is stubbed behind this interface so a real provider
 * (Razorpay/Stripe) can be dropped in later without touching callers.
 */
export async function createPaymentIntent(params: {
  referenceId: string;
  referenceType: PaymentReferenceType;
  amount: number;
}) {
  const payment = await Payment.create({
    referenceId: params.referenceId,
    referenceType: params.referenceType,
    gateway: env.payment.gateway,
    amount: params.amount,
    currency: 'INR',
    status: 'CREATED',
  });

  if (env.payment.gateway === 'STUB') {
    return {
      paymentId: payment.id,
      gateway: 'STUB',
      clientSecret: `stub_secret_${payment.id}`,
      amount: params.amount,
      currency: 'INR',
    };
  }

  // Real gateway order creation would happen here (e.g. Razorpay orders.create)
  throw ApiError.internal(`Payment gateway ${env.payment.gateway} not yet configured`);
}

export function verifyWebhookSignature(rawBody: string, signature: string | undefined): boolean {
  if (!signature) return false;
  const expected = crypto
    .createHmac('sha256', env.payment.webhookSecret)
    .update(rawBody)
    .digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}

export async function handlePaymentSuccess(paymentId: string, transactionId: string, rawResponse?: unknown) {
  const payment = await Payment.findById(paymentId);
  if (!payment) throw ApiError.notFound('Payment record not found');

  payment.status = 'SUCCESS';
  payment.transactionId = transactionId;
  payment.rawResponse = rawResponse;
  await payment.save();

  if (payment.referenceType === 'ORDER') {
    await Order.findByIdAndUpdate(payment.referenceId, { paymentStatus: 'PAID' });
  } else {
    const booking = await BanquetBooking.findById(payment.referenceId);
    if (booking) {
      booking.amountPaid += payment.amount;
      booking.paymentStatus = booking.amountPaid >= booking.totalAmount ? 'PAID' : 'PARTIALLY_PAID';
      await booking.save();
    }
  }

  return payment;
}

export async function markRefunded(paymentId: string) {
  const payment = await Payment.findById(paymentId);
  if (!payment) throw ApiError.notFound('Payment record not found');
  payment.status = 'REFUNDED';
  await payment.save();

  if (payment.referenceType === 'ORDER') {
    await Order.findByIdAndUpdate(payment.referenceId, { paymentStatus: 'REFUNDED' });
  } else {
    await BanquetBooking.findByIdAndUpdate(payment.referenceId, { paymentStatus: 'REFUNDED' });
  }
  return payment;
}
