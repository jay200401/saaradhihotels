import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import {
  updateMeSchema,
  changePasswordSchema,
  addressSchema,
  addressIdParamSchema,
  addressUpdateSchema,
  wishlistAddSchema,
  wishlistRemoveSchema,
  paymentMethodSchema,
} from '../validators/user.validators';

const router = Router();

router.use(authenticate);

router.get('/me', userController.getMe);
router.put('/me', validate(updateMeSchema), userController.updateMe);
router.put('/me/password', validate(changePasswordSchema), userController.changePassword);

router.get('/me/addresses', userController.listAddresses);
router.post('/me/addresses', validate(addressSchema), userController.addAddress);
router.put('/me/addresses/:id', validate(addressUpdateSchema), userController.updateAddress);
router.delete('/me/addresses/:id', validate(addressIdParamSchema), userController.deleteAddress);
router.patch('/me/addresses/:id/default', validate(addressIdParamSchema), userController.setDefaultAddress);

router.get('/me/wishlist', userController.listWishlist);
router.post('/me/wishlist', validate(wishlistAddSchema), userController.addToWishlist);
router.delete('/me/wishlist/:menuItemId', validate(wishlistRemoveSchema), userController.removeFromWishlist);

router.get('/me/payment-methods', userController.listPaymentMethods);
router.post('/me/payment-methods', validate(paymentMethodSchema), userController.addPaymentMethod);
router.delete('/me/payment-methods/:id', validate(addressIdParamSchema), userController.deletePaymentMethod);

export default router;
