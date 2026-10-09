import { Router } from 'express';
import * as reservationController from '../controllers/reservation.controller';
import { authenticate, optionalAuthenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import {
  availabilityQuerySchema,
  floorQuerySchema,
  createReservationSchema,
  idParamSchema,
} from '../validators/reservation.validators';

const router = Router();

router.get('/availability', validate(availabilityQuerySchema), reservationController.getAvailability);
router.get('/floor', validate(floorQuerySchema), reservationController.getFloor);
router.post('/', optionalAuthenticate, validate(createReservationSchema), reservationController.createReservation);
router.get('/me', authenticate, reservationController.listMyReservations);
router.post('/:id/cancel', optionalAuthenticate, validate(idParamSchema), reservationController.cancelReservation);

export default router;
