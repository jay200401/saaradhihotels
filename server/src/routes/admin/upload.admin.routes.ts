import { Router } from 'express';
import { uploadImage } from '../../middlewares/upload';
import * as uploadController from '../../controllers/admin/upload.admin.controller';

const router = Router();

router.post('/image', uploadImage.single('image'), uploadController.uploadSingleImage);

export default router;
