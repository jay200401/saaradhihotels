import { Router } from 'express';
import { authenticate, requireRoles } from '../../middlewares/auth';
import { ROLES } from '../../utils/constants';
import menuAdminRoutes from './menu.admin.routes';
import orderAdminRoutes from './order.admin.routes';
import reservationAdminRoutes from './reservation.admin.routes';
import waitlistAdminRoutes from './waitlist.admin.routes';
import banquetAdminRoutes from './banquet.admin.routes';
import couponAdminRoutes from './coupon.admin.routes';
import customerAdminRoutes from './customer.admin.routes';
import reportAdminRoutes from './report.admin.routes';
import settingsAdminRoutes from './settings.admin.routes';
import reviewAdminRoutes from './review.admin.routes';
import uploadAdminRoutes from './upload.admin.routes';

const router = Router();

router.use(authenticate);

const { ADMIN, MANAGER, KITCHEN_STAFF, FRONT_DESK, DELIVERY_STAFF } = ROLES;

router.use('/menu', requireRoles(ADMIN, MANAGER), menuAdminRoutes);
router.use('/orders', requireRoles(ADMIN, MANAGER, KITCHEN_STAFF, FRONT_DESK, DELIVERY_STAFF), orderAdminRoutes);
router.use('/reservations', requireRoles(ADMIN, MANAGER, FRONT_DESK), reservationAdminRoutes);
router.use('/waitlist', requireRoles(ADMIN, MANAGER, FRONT_DESK), waitlistAdminRoutes);
router.use('/banquets', requireRoles(ADMIN, MANAGER), banquetAdminRoutes);
router.use('/coupons', requireRoles(ADMIN, MANAGER), couponAdminRoutes);
router.use('/customers', requireRoles(ADMIN, MANAGER, FRONT_DESK), customerAdminRoutes);
router.use('/reports', requireRoles(ADMIN, MANAGER), reportAdminRoutes);
router.use('/settings', requireRoles(ADMIN, MANAGER), settingsAdminRoutes);
router.use('/reviews', requireRoles(ADMIN, MANAGER), reviewAdminRoutes);
router.use('/uploads', requireRoles(ADMIN, MANAGER), uploadAdminRoutes);

export default router;
