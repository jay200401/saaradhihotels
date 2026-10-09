import { Router } from 'express';
import * as reportAdminController from '../../controllers/admin/report.admin.controller';

const router = Router();

router.get('/dashboard', reportAdminController.dashboardSummary);
router.get('/revenue', reportAdminController.revenueReport);
router.get('/top-items', reportAdminController.topItemsReport);
router.get('/no-show-rate', reportAdminController.noShowReport);
router.get('/banquet-revenue', reportAdminController.banquetRevenueReport);

export default router;
