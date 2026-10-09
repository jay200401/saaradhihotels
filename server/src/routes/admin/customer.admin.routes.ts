import { Router } from 'express';
import * as customerAdminController from '../../controllers/admin/customer.admin.controller';

const router = Router();

router.get('/', customerAdminController.listCustomers);
router.get('/:id', customerAdminController.getCustomerProfile);

export default router;
