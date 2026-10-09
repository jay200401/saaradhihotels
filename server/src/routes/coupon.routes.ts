import { Router } from 'express';
import * as couponController from '../controllers/coupon.controller';
import { optionalAuthenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { validateCouponSchema } from '../validators/coupon.validators';

const router = Router();

router.post('/validate', optionalAuthenticate, validate(validateCouponSchema), couponController.validateCoupon);

export default router;
