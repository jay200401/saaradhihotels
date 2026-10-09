import { Router } from 'express';
import * as menuAdminController from '../../controllers/admin/menu.admin.controller';
import { validate } from '../../middlewares/validate';
import {
  categoryCreateSchema,
  categoryUpdateSchema,
  itemCreateSchema,
  itemUpdateSchema,
  itemAvailabilitySchema,
  idParamSchema,
} from '../../validators/menu.validators';

const router = Router();

router.get('/categories', menuAdminController.listAllCategories);
router.post('/categories', validate(categoryCreateSchema), menuAdminController.createCategory);
router.put('/categories/:id', validate(categoryUpdateSchema), menuAdminController.updateCategory);
router.delete('/categories/:id', validate(idParamSchema), menuAdminController.deleteCategory);

router.get('/items', menuAdminController.listAllItems);
router.post('/items', validate(itemCreateSchema), menuAdminController.createItem);
router.put('/items/:id', validate(itemUpdateSchema), menuAdminController.updateItem);
router.delete('/items/:id', validate(idParamSchema), menuAdminController.deleteItem);
router.patch(
  '/items/:id/availability',
  validate(itemAvailabilitySchema),
  menuAdminController.setItemAvailability,
);

export default router;
