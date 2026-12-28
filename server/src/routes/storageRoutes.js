import { Router } from 'express';
import { getDatabaseStatus } from '../config/db.js';
import { StorageEstimate } from '../models/StorageEstimate.js';
import {
  computeStorageEstimate,
  validateStoragePayload,
} from '../services/storageService.js';

const router = Router();

router.post('/', async (req, res, next) => {
  try {
    const errors = validateStoragePayload(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors,
      });
    }

    const result = computeStorageEstimate(req.body);

    if (getDatabaseStatus() === 'connected') {
      try {
        const saved = await StorageEstimate.create({
          householdType: result.householdType,
          people: result.people,
          dailyDemandPerPersonL: result.dailyDemandPerPersonL,
          additionalDailyDemandL: result.additionalDailyDemandL,
          storageDays: result.storageDays,
          dailyHouseholdDemandL: result.dailyHouseholdDemandL,
          totalStorageDemandL: result.totalStorageDemandL,
          totalStorageDemandKl: result.totalStorageDemandKl,
        });
        result.id = String(saved._id);
      } catch (dbErr) {
        console.warn('[Storage] DB save skipped:', dbErr.message);
      }
    }

    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
});

export default router;
