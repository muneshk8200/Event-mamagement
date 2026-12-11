import { Router } from 'express';
import { body } from 'express-validator';
import { requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createEvent, listEvents, getEvent, updateEvent, deleteEvent, togglePublish, dashboard
} from '../controllers/eventController.js';
import { listRegistrations, exportRegistrations } from '../controllers/registrationController.js';
import multer from 'multer';

const router = Router();
const upload = multer({ dest: process.env.UPLOAD_DIR || 'uploads', limits: { fileSize: 5 * 1024 * 1024 } });

router.use(requireAuth);
router.get('/dashboard', asyncHandler(dashboard));
router.get('/', asyncHandler(listEvents));
router.post('/', [
  body('name').trim().notEmpty(),
  body('date').isISO8601().withMessage('A valid event date is required')
], validateRequest, asyncHandler(createEvent));
router.get('/:id/registrations/export', asyncHandler(exportRegistrations));
router.get('/:id/registrations', asyncHandler(listRegistrations));
router.patch('/:id/publish', asyncHandler(togglePublish));
router.get('/:id', asyncHandler(getEvent));
router.patch('/:id', asyncHandler(updateEvent));
router.delete('/:id', asyncHandler(deleteEvent));
export default router;
