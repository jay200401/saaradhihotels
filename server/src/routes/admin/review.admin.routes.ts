import { Router } from 'express';
import * as reviewAdminController from '../../controllers/admin/review.admin.controller';
import { validate } from '../../middlewares/validate';
import { flagReviewSchema } from '../../validators/review.validators';

const router = Router();

router.get('/', reviewAdminController.listReviews);
router.patch('/:id/flag', validate(flagReviewSchema), reviewAdminController.flagReview);

export default router;
