import { Router } from 'express';
import * as orderAdminController from '../../controllers/admin/order.admin.controller';
import { validate } from '../../middlewares/validate';
import { updateOrderStatusSchema, idParamSchema } from '../../validators/order.validators';

const router = Router();

router.get('/', orderAdminController.listOrders);
router.patch('/:id/status', validate(updateOrderStatusSchema), orderAdminController.updateStatus);
router.patch('/:id/assign-delivery', validate(idParamSchema), orderAdminController.assignDelivery);

export default router;
