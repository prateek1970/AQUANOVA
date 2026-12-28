import { getDatabaseStatus } from '../config/db.js';
import { Calculation } from '../models/Calculation.js';
import {
  computeHarvestingResult,
  validateCalculationPayload,
} from '../services/calculatorService.js';

const inMemoryHistory = [];

export async function getHistory(_req, res, next) {
  try {
    if (getDatabaseStatus() === 'connected') {
      const docs = await Calculation.find().sort({ createdAt: -1 }).limit(25).lean();
      return res.json({
        success: true,
        database: 'connected',
        history: docs,
      });
    }

    return res.json({
      success: true,
      database: 'unavailable',
      message: 'MongoDB is not configured; returning session history.',
      history: inMemoryHistory,
    });
  } catch (err) {
    return next(err);
  }
}

export async function createHistory(req, res, next) {
  try {
    const errors = validateCalculationPayload(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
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
        console.warn('[History] DB save skipped:', dbErr.message);
      }
    }

    inMemoryHistory.unshift(result);
    if (inMemoryHistory.length > 25) inMemoryHistory.pop();

    return res.status(201).json({
      success: true,
      database: getDatabaseStatus() === 'connected' ? 'connected' : 'unavailable',
      entry: result,
    });
  } catch (err) {
    return next(err);
  }
}
