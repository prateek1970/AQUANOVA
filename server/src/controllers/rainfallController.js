import { getDatabaseStatus } from '../config/db.js';
import { RainfallRecord } from '../models/RainfallRecord.js';
import {
  computeRainfallAnalytics,
  validateRainfallPayload,
} from '../services/rainfallService.js';

const inMemoryRainfall = [];

export async function createRainfall(req, res, next) {
  try {
    const errors = validateRainfallPayload(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors,
      });
    }

    const record = computeRainfallAnalytics(req.body);
    let persistent = false;

    if (getDatabaseStatus() === 'connected') {
      try {
        const saved = await RainfallRecord.create({
          locationName: record.locationName,
          year: record.year,
          sourceType: record.sourceType,
          monthlyRainfall: record.monthlyRainfall,
          totalAnnualMm: record.totalAnnualMm,
          averageMonthlyMm: record.averageMonthlyMm,
        });
        record.id = String(saved._id);
        persistent = true;
      } catch (dbErr) {
        console.warn('[Rainfall] DB save skipped:', dbErr.message);
      }
    }

    inMemoryRainfall.unshift(record);
    if (inMemoryRainfall.length > 25) inMemoryRainfall.pop();

    return res.status(201).json({
      success: true,
      persistent,
      message: persistent
        ? 'Rainfall record saved to MongoDB.'
        : 'MongoDB unavailable; rainfall record saved for current session only.',
      record,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getRainfall(req, res, next) {
  try {
    const yearFilter = req.query?.year ? Number(req.query.year) : null;

    if (getDatabaseStatus() === 'connected') {
      const query = yearFilter ? { year: yearFilter } : {};
      const docs = await RainfallRecord.find(query).sort({ createdAt: -1 }).limit(25).lean();
      return res.json({
        success: true,
        persistent: true,
        records: docs.map((d) => ({ ...d, id: String(d._id) })),
      });
    }

    const filtered = yearFilter
      ? inMemoryRainfall.filter((r) => r.year === yearFilter)
      : inMemoryRainfall;

    return res.json({
      success: true,
      persistent: false,
      message: 'MongoDB unavailable; returning session rainfall records.',
      records: filtered,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateRainfall(req, res, next) {
  try {
    const { id } = req.params;
    const errors = validateRainfallPayload(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors,
      });
    }

    const updated = computeRainfallAnalytics({ ...req.body, id });
    let persistent = false;

    if (getDatabaseStatus() === 'connected') {
      try {
        const doc = await RainfallRecord.findByIdAndUpdate(
          id,
          {
            locationName: updated.locationName,
            year: updated.year,
            sourceType: updated.sourceType,
            monthlyRainfall: updated.monthlyRainfall,
            totalAnnualMm: updated.totalAnnualMm,
            averageMonthlyMm: updated.averageMonthlyMm,
          },
          { new: true }
        );
        if (!doc) {
          return res.status(404).json({
            success: false,
            error: 'Rainfall record not found.',
          });
        }
        persistent = true;
      } catch (dbErr) {
        console.warn('[Rainfall] DB update skipped:', dbErr.message);
      }
    } else {
      const idx = inMemoryRainfall.findIndex((r) => r.id === id);
      if (idx === -1) {
        return res.status(404).json({
          success: false,
          error: 'Rainfall record not found.',
        });
      }
      inMemoryRainfall[idx] = updated;
    }

    return res.status(200).json({
      success: true,
      persistent,
      message: persistent
        ? 'Rainfall record updated in MongoDB.'
        : 'MongoDB unavailable; rainfall record updated for current session.',
      record: updated,
    });
  } catch (err) {
    return next(err);
  }
}
