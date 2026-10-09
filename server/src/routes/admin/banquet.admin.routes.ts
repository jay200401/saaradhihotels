import { Router } from 'express';
import * as banquetAdminController from '../../controllers/admin/banquet.admin.controller';
import { validate } from '../../middlewares/validate';
import {
  hallCreateSchema,
  hallUpdateSchema,
  packageCreateSchema,
  packageUpdateSchema,
  bookingStatusSchema,
  inquiryStatusSchema,
  checklistUpdateSchema,
  idParamSchema,
} from '../../validators/banquet.validators';

const router = Router();

router.get('/halls', banquetAdminController.listHalls);
router.post('/halls', validate(hallCreateSchema), banquetAdminController.createHall);
router.put('/halls/:id', validate(hallUpdateSchema), banquetAdminController.updateHall);
router.delete('/halls/:id', validate(idParamSchema), banquetAdminController.deleteHall);

router.get('/packages', banquetAdminController.listPackages);
router.post('/packages', validate(packageCreateSchema), banquetAdminController.createPackage);
router.put('/packages/:id', validate(packageUpdateSchema), banquetAdminController.updatePackage);
router.delete('/packages/:id', validate(idParamSchema), banquetAdminController.deletePackage);

router.get('/bookings', banquetAdminController.listBookings);
router.patch('/bookings/:id/status', validate(bookingStatusSchema), banquetAdminController.updateBookingStatus);
router.post('/bookings/:id/checklist', validate(checklistUpdateSchema), banquetAdminController.updateChecklist);

router.get('/inquiries', banquetAdminController.listInquiries);
router.patch('/inquiries/:id/status', validate(inquiryStatusSchema), banquetAdminController.updateInquiryStatus);

export default router;
