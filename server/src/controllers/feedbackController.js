import { getDatabaseStatus } from '../config/db.js';
import { Feedback } from '../models/Feedback.js';
import {
  computeSurveyStats,
  validateSurveyPayload,
} from '../services/feedbackService.js';

const inMemoryFeedback = [];
const recentSubmissionFingerprints = new Map();

export async function createFeedback(req, res, next) {
  try {
    const errors = validateSurveyPayload(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Please complete all required survey fields.',
        details: errors,
      });
    }

    // Duplicate-submission protection per IP + payload within 15 seconds
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const fingerprint = `${ip}:${req.body.respondentCategory}:${req.body.buildingType}:${JSON.stringify(req.body.answers)}`;
    const lastTime = recentSubmissionFingerprints.get(fingerprint);
    if (lastTime && Date.now() - lastTime < 15_000) {
      return res.status(409).json({
        success: false,
        error: 'Duplicate submission detected. Your survey response was already recorded.',
      });
    }
    recentSubmissionFingerprints.set(fingerprint, Date.now());

    const entry = {
      id: `fb-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      respondentCategory: req.body.respondentCategory,
      locality: typeof req.body.locality === 'string' ? req.body.locality.trim() : '',
      buildingType: req.body.buildingType,
      answers: {
        q1Familiar: req.body.answers.q1Familiar,
        q2HasSystem: req.body.answers.q2HasSystem,
        q3MainSource: req.body.answers.q3MainSource,
        q4AwareBenefits: req.body.answers.q4AwareBenefits,
        q5Shortages: req.body.answers.q5Shortages,
        q6ConsiderInstall: req.body.answers.q6ConsiderInstall,
        q7BiggestConcern: req.body.answers.q7BiggestConcern,
        q8JoinCampaign: req.body.answers.q8JoinCampaign,
        q9Importance: req.body.answers.q9Importance,
      },
      suggestions:
        typeof req.body.suggestions === 'string' ? req.body.suggestions.trim() : '',
      consentGiven: true,
      createdAt: new Date().toISOString(),
    };

    let persistent = false;
    if (getDatabaseStatus() === 'connected') {
      try {
        const saved = await Feedback.create(entry);
        entry.id = String(saved._id);
        persistent = true;
      } catch (dbErr) {
        console.warn('[Feedback] DB save skipped:', dbErr.message);
      }
    }

    inMemoryFeedback.unshift(entry);
    if (inMemoryFeedback.length > 200) inMemoryFeedback.pop();

    return res.status(201).json({
      success: true,
      persistent,
      message: persistent
        ? 'Thank you! Your anonymous survey response was saved to the database.'
        : 'Thank you! Your anonymous survey response was recorded for this session (MongoDB unavailable).',
    });
  } catch (err) {
    return next(err);
  }
}

export async function getFeedbackStats(_req, res, next) {
  try {
    let records = inMemoryFeedback;
    let persistent = false;

    if (getDatabaseStatus() === 'connected') {
      try {
        records = await Feedback.find().lean();
        persistent = true;
      } catch (dbErr) {
        console.warn('[Feedback] DB read failed, using session records:', dbErr.message);
      }
    }

    const stats = computeSurveyStats(records);
    return res.json({
      success: true,
      persistent,
      stats,
    });
  } catch (err) {
    return next(err);
  }
}
