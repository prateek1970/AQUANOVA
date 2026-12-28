import { getDatabaseStatus } from '../config/db.js';
import { AiConversation } from '../models/AiConversation.js';
import {
  computeHarvestingResult,
  validateCalculationPayload,
} from '../services/calculatorService.js';
import {
  computeStorageEstimate,
  validateStoragePayload,
} from '../services/storageService.js';
import {
  generateChatReply,
  generatePersonalizedRecommendations,
} from '../services/geminiService.js';

export async function handleChat(req, res, next) {
  try {
    const rawMessage = req.body?.message;
    const message = typeof rawMessage === 'string' ? rawMessage.trim() : '';

    if (!message) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a message for JALRAKSHA AI Assistant.',
      });
    }
    if (message.length > 1000) {
      return res.status(400).json({
        success: false,
        error: 'Message is too long (maximum 1,000 characters).',
      });
    }

    const reply = await generateChatReply(message);

    if (getDatabaseStatus() === 'connected') {
      try {
        const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : 'anonymous';
        await AiConversation.insertMany([
          { sessionId, role: 'user', message },
          { sessionId, role: 'assistant', message: reply },
        ]);
      } catch (dbErr) {
        console.warn('[AI] Conversation log skipped:', dbErr.message);
      }
    }

    return res.status(200).json({
      success: true,
      reply,
    });
  } catch (err) {
    return next(err);
  }
}

export async function handleRecommendations(req, res, next) {
  try {
    const calcErrors = validateCalculationPayload({
      roofArea: req.body?.roofArea,
      rainfallMm: req.body?.rainfallMm,
      runoffCoefficient: req.body?.runoffCoefficient,
    });
    const storageErrors = validateStoragePayload({
      people: req.body?.people,
      dailyDemandPerPersonL: req.body?.dailyDemandPerPersonL,
      storageDays: req.body?.storageDays,
    });

    const combinedErrors = { ...calcErrors, ...storageErrors };
    if (Object.keys(combinedErrors).length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: combinedErrors,
      });
    }

    // Deterministic math remains the single source of truth
    const harvest = computeHarvestingResult({
      roofArea: req.body.roofArea,
      rainfallMm: req.body.rainfallMm,
      runoffCoefficient: req.body.runoffCoefficient,
      roofMaterial: req.body.roofMaterial || 'Concrete',
      rainfallPeriod: req.body.rainfallPeriod || 'Annual',
    });

    const storage = computeStorageEstimate({
      people: req.body.people,
      dailyDemandPerPersonL: req.body.dailyDemandPerPersonL,
      storageDays: req.body.storageDays,
    });

    const recommendations = await generatePersonalizedRecommendations({
      harvest,
      storage,
    });

    return res.status(200).json({
      success: true,
      calculatedResults: {
        harvestedLiters: harvest.harvestedLiters,
        kilolitres: harvest.kilolitres,
        roofArea: harvest.roofArea,
        rainfallMm: harvest.rainfallMm,
        runoffCoefficient: harvest.runoffCoefficient,
        dailyHouseholdDemandL: storage.dailyHouseholdDemandL,
        totalStorageDemandL: storage.totalStorageDemandL,
        totalStorageDemandKl: storage.totalStorageDemandKl,
      },
      recommendations,
    });
  } catch (err) {
    return next(err);
  }
}
