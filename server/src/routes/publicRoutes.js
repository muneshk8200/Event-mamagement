import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { publicEvent } from '../controllers/eventController.js';
import { createPublicRegistration } from '../controllers/registrationController.js';

const router = Router();
router.get('/events/:slug', asyncHandler(publicEvent));
router.post('/events/:slug/register', asyncHandler(createPublicRegistration));
export default router;
