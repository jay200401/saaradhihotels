import { Router } from 'express';
import * as waitlistAdminController from '../../controllers/admin/waitlist.admin.controller';
import { validate } from '../../middlewares/validate';
import { waitlistStatusSchema } from '../../validators/waitlist.validators';

const router = Router();

router.get('/', waitlistAdminController.listWaitlist);
router.patch('/:id/status', validate(waitlistStatusSchema), waitlistAdminController.updateStatus);

export default router;
