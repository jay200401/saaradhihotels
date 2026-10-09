import { Router } from 'express';
import * as reviewController from '../controllers/review.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { createReviewSchema, idParamSchema } from '../validators/review.validators';

const router = Router();

router.post('/', authenticate, validate(createReviewSchema), reviewController.createReview);
router.get('/item/:id', validate(idParamSchema), reviewController.listItemReviews);

export default router;
