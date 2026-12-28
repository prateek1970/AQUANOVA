import { Router } from 'express';
import {
  createFeedback,
  getFeedbackStats,
} from '../controllers/feedbackController.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/stats', getFeedbackStats);
router.post('/', aiRateLimiter({ windowMs: 60_000, maxRequests: 15 }), createFeedback);

export default router;
