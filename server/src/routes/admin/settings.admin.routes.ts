import { Router } from 'express';
import * as settingsAdminController from '../../controllers/admin/settings.admin.controller';

const router = Router();

router.get('/', settingsAdminController.getSettingsAdmin);
router.put('/', settingsAdminController.updateSettingsAdmin);

export default router;
