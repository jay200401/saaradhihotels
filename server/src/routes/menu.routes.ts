import { Router } from 'express';
import * as menuController from '../controllers/menu.controller';

const router = Router();

router.get('/categories', menuController.listCategories);
router.get('/items', menuController.listItems);
router.get('/items/:id', menuController.getItem);

export default router;
