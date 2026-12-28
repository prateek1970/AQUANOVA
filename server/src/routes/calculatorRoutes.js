import { Router } from 'express';
import { getDatabaseStatus } from '../config/db.js';
import { Calculation } from '../models/Calculation.js';
import {
  computeHarvestingResult,
  validateCalculationPayload,
} from '../services/calculatorService.js';

const router = Router();
const inMemoryHistory = [];

router.post('/', async (req, res, next) => {
  try {
    const errors = validateCalculationPayload(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors,
      });
    }

    const result = computeHarvestingResult(req.body);

    if (getDatabaseStatus() === 'connected') {
      try {
        const saved = await Calculation.create({
          roofLength: result.roofLength,
          roofWidth: result.roofWidth,
          roofArea: result.roofArea,
          rainfallMm: result.rainfallMm,
          rainfallPeriod: result.rainfallPeriod,
          roofMaterial: result.roofMaterial,
          runoffCoefficient: result.runoffCoefficient,
          harvestedLiters: result.harvestedLiters,
          kilolitres: result.kilolitres,
        });
        result.id = String(saved._id);
      } catch (dbErr) {
        console.warn('[Calculator] DB save skipped:', dbErr.message);
      }
    }

    inMemoryHistory.unshift(result);
    if (inMemoryHistory.length > 25) {
      inMemoryHistory.pop();
    }

    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
});

router.get('/history', async (_req, res, next) => {
  try {
    if (getDatabaseStatus() === 'connected') {
      const docs = await Calculation.find().sort({ createdAt: -1 }).limit(25).lean();
      return res.json({ source: 'mongodb', history: docs });
    }
    return res.json({ source: 'memory', history: inMemoryHistory });
  } catch (err) {
    return next(err);
  }
});

export default router;
