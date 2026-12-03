import { Router } from 'express';
import * as storeController from '../controllers/storeController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ratingValueSchema, uuidParamSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

router.get('/', authorize('NORMAL_USER'), storeController.listStores);
router.put(
  '/:id/rating',
  authorize('NORMAL_USER'),
  validate(uuidParamSchema, 'params'),
  validate(ratingValueSchema),
  storeController.rateStore
);
router.post(
  '/:id/rating',
  authorize('NORMAL_USER'),
  validate(uuidParamSchema, 'params'),
  validate(ratingValueSchema),
  storeController.rateStore
);

export default router;
