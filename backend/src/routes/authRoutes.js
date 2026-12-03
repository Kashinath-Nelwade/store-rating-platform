import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  loginSchema,
  signupSchema,
  updatePasswordSchema,
} from '../validators/schemas.js';

const router = Router();

router.post('/signup', validate(signupSchema), authController.signup);
router.post('/login', validate(loginSchema), authController.login);
router.get('/me', authenticate, authController.getMe);
router.patch(
  '/password',
  authenticate,
  validate(updatePasswordSchema),
  authController.updatePassword
);
router.post('/logout', authenticate, authController.logout);

export default router;
