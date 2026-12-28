import { Router } from 'express';
import { getDatabaseStatus } from '../config/db.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'jalraksha-api',
    database: getDatabaseStatus(),
    timestamp: new Date().toISOString(),
  });
});

export default router;
