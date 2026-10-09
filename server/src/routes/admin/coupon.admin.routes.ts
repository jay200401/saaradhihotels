import { Router } from 'express';
import * as couponAdminController from '../../controllers/admin/coupon.admin.controller';
import { validate } from '../../middlewares/validate';
import { couponCreateSchema, couponUpdateSchema, idParamSchema } from '../../validators/coupon.validators';

const router = Router();

router.get('/', couponAdminController.listCoupons);
router.post('/', validate(couponCreateSchema), couponAdminController.createCoupon);
router.put('/:id', validate(couponUpdateSchema), couponAdminController.updateCoupon);
router.delete('/:id', validate(idParamSchema), couponAdminController.deleteCoupon);

export default router;
