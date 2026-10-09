import { Router } from 'express';
import * as reservationAdminController from '../../controllers/admin/reservation.admin.controller';
import * as tableAdminController from '../../controllers/admin/table.admin.controller';
import { validate } from '../../middlewares/validate';
import {
  reservationStatusSchema,
  assignTablesSchema,
} from '../../validators/reservation.validators';
import { tableCreateSchema, tableUpdateSchema, idParamSchema } from '../../validators/table.validators';

const router = Router();

router.get('/', reservationAdminController.listReservations);
router.patch('/:id/status', validate(reservationStatusSchema), reservationAdminController.updateStatus);
router.patch('/:id/assign-tables', validate(assignTablesSchema), reservationAdminController.assignTables);

router.get('/tables/all', tableAdminController.listTables);
router.post('/tables', validate(tableCreateSchema), tableAdminController.createTable);
router.put('/tables/:id', validate(tableUpdateSchema), tableAdminController.updateTable);
router.delete('/tables/:id', validate(idParamSchema), tableAdminController.deleteTable);

export default router;
