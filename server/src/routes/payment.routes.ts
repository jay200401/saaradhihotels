import { Router } from 'express';
import * as paymentController from '../controllers/payment.controller';
import { optionalAuthenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { createOrderPaymentSchema, createBanquetPaymentSchema } from '../validators/payment.validators';
import { paymentRateLimiter } from '../middlewares/rateLimit';

const router = Router();

router.post(
  '/order',
  paymentRateLimiter,
  optionalAuthenticate,
  validate(createOrderPaymentSchema),
  paymentController.createOrderPayment,
);
router.post(
  '/banquet',
  paymentRateLimiter,
  optionalAuthenticate,
  validate(createBanquetPaymentSchema),
  paymentController.createBanquetPayment,
);
router.post('/webhook', paymentController.webhook);

export default router;
