import { Router } from 'express';
import { createHistory, getHistory } from '../controllers/historyController.js';

const router = Router();

router.get('/', getHistory);
router.post('/', createHistory);

export default router;
