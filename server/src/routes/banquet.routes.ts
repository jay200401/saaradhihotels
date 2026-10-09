import { Router } from 'express';
import * as banquetController from '../controllers/banquet.controller';
import { authenticate, optionalAuthenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import {
  quoteSchema,
  createBookingSchema,
  inquirySchema,
  idParamSchema,
  slugParamSchema,
  packagesQuerySchema,
} from '../validators/banquet.validators';

const router = Router();

router.get('/halls', banquetController.listHalls);
router.get('/halls/:slug', validate(slugParamSchema), banquetController.getHall);
router.get('/packages', validate(packagesQuerySchema), banquetController.listPackages);
router.post('/quote', validate(quoteSchema), banquetController.getQuote);
router.post('/bookings', optionalAuthenticate, validate(createBookingSchema), banquetController.createBooking);
router.get('/bookings/me', authenticate, banquetController.listMyBookings);
router.post('/bookings/:id/cancel', authenticate, validate(idParamSchema), banquetController.cancelBooking);
router.post('/inquiries', optionalAuthenticate, validate(inquirySchema), banquetController.createInquiry);
router.get('/inquiries/me', authenticate, banquetController.listMyInquiries);

export default router;
