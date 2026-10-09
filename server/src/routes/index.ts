import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import menuRoutes from './menu.routes';
import orderRoutes from './order.routes';
import couponRoutes from './coupon.routes';
import reservationRoutes from './reservation.routes';
import waitlistRoutes from './waitlist.routes';
import banquetRoutes from './banquet.routes';
import reviewRoutes from './review.routes';
import paymentRoutes from './payment.routes';
import settingsRoutes from './settings.routes';
import adminRoutes from './admin';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/menu', menuRoutes);
router.use('/orders', orderRoutes);
router.use('/coupons', couponRoutes);
router.use('/reservations', reservationRoutes);
router.use('/waitlist', waitlistRoutes);
router.use('/banquets', banquetRoutes);
router.use('/reviews', reviewRoutes);
router.use('/payments', paymentRoutes);
router.use('/settings', settingsRoutes);
router.use('/admin', adminRoutes);

export default router;
