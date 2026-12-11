import { Router } from 'express';
import { body } from 'express-validator';
import { register, login, me } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { imageUpload } from '../middleware/upload.js';

const router = Router();

router.post('/register', imageUpload.single('logo'), [
  body('name').trim().notEmpty().withMessage('Organization name is required'),
  body('email').isEmail().withMessage('Enter a valid email'),
  body('phone').trim().notEmpty().withMessage('Phone is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
], validateRequest, asyncHandler(register));

router.post('/login', [
  body('email').isEmail(),
  body('password').notEmpty()
], validateRequest, asyncHandler(login));

router.get('/me', requireAuth, asyncHandler(me));
export default router;
