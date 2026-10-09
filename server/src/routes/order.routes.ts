import { Router } from 'express';
import * as orderController from '../controllers/order.controller';
import { authenticate, optionalAuthenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { createOrderSchema, idParamSchema } from '../validators/order.validators';

const router = Router();

router.post('/', optionalAuthenticate, validate(createOrderSchema), orderController.createOrder);
router.get('/', authenticate, orderController.listMyOrders);
router.get('/:id', optionalAuthenticate, validate(idParamSchema), orderController.getOrder);
router.post('/:id/cancel', authenticate, validate(idParamSchema), orderController.cancelOrder);
router.post('/:id/reorder', authenticate, validate(idParamSchema), orderController.reorder);

export default router;
