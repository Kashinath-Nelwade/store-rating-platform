import { Router } from 'express';
import * as adminController from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createStoreSchema,
  createUserSchema,
  uuidParamSchema,
} from '../validators/schemas.js';

const router = Router();

router.use(authenticate, authorize('SYSTEM_ADMIN'));

router.get('/dashboard', adminController.getDashboard);
router.get('/users', adminController.getUsers);
router.get(
  '/users/:id',
  validate(uuidParamSchema, 'params'),
  adminController.getUserById
);
router.post('/users', validate(createUserSchema), adminController.createUser);

router.get('/stores', adminController.getStores);
router.post('/stores', validate(createStoreSchema), adminController.createStore);

export default router;
