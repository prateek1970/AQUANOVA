import { Router } from 'express';
import { handleChat, handleRecommendations } from '../controllers/aiController.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.use(aiRateLimiter({ windowMs: 60_000, maxRequests: 20 }));

router.post('/chat', handleChat);
router.post('/recommendations', handleRecommendations);

export default router;
