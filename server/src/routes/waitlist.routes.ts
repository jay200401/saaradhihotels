import { Router } from 'express';
import * as waitlistController from '../controllers/waitlist.controller';
import { authenticate, optionalAuthenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { joinWaitlistSchema, idParamSchema } from '../validators/waitlist.validators';

const router = Router();

router.post('/', optionalAuthenticate, validate(joinWaitlistSchema), waitlistController.join);
router.get('/me', authenticate, waitlistController.listMine);
router.post('/:id/cancel', optionalAuthenticate, validate(idParamSchema), waitlistController.cancel);

export default router;
