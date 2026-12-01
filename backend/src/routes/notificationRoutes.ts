import { Router } from 'express';
import {
  getNotifications,
  getNotificationStats,
  triggerSync,
} from '../controllers/notificationController.js';
import { optionalProtect } from '../middleware/authMiddleware.js';

const router = Router();

// @route   GET /api/notifications
// Optional authentication for personalization
router.get('/', optionalProtect, getNotifications);

// @route   GET /api/notifications/stats
router.get('/stats', optionalProtect, getNotificationStats);

// @route   POST /api/notifications/sync
router.post('/sync', triggerSync);

export default router;
