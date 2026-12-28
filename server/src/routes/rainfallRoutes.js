import { Router } from 'express';
import {
  createRainfall,
  getRainfall,
  updateRainfall,
} from '../controllers/rainfallController.js';

const router = Router();

router.get('/', getRainfall);
router.post('/', createRainfall);
router.put('/:id', updateRainfall);

export default router;
