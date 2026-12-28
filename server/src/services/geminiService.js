import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';

const AI_SYSTEM_INSTRUCTION = `You are JALRAKSHA AI ASSISTANT, a helpful water conservation and rooftop rainwater harvesting guide for households and communities.
Rules you must follow:
1. Use simple, clear, practical English.
2. Stay focused on rainwater harvesting, rooftop collection, household water demand, storage planning, maintenance, filtration, and sustainable water usage.
3. Never claim that untreated rainwater is safe to drink. Always state that drinking rainwater requires proper filtration and disinfection/testing.
4. Never invent local rainfall statistics or water-quality measurements.
5. Avoid unsupported structural or engineering claims; remind users to consult a qualified engineer for final structural tank sizing, foundation, or plumbing design.`;

function createApiError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.isSafe = true;
  return err;
}

function mapGeminiError(error) {
  const msg = String(error?.message || '').toLowerCase();
  const status = error?.status || error?.statusCode;

  if (status === 401 || status === 403 || msg.includes('api key') || msg.includes('permission')) {
    return createApiError(401, 'Invalid Gemini API key configured on the server.');
  }
  if (status === 429 || msg.includes('quota') || msg.includes('rate limit')) {
    return createApiError(429, 'Gemini AI rate limit reached. Please try again shortly.');
  }
  if (msg.includes('timed out')) {
    return createApiError(504, 'Gemini AI request timed out. Please try again.');
  }
  return createApiError(502, 'Unable to reach Gemini AI service right now. Please try again.');
}

async function callGeminiWithTimeout(prompt, apiKey = env.geminiApiKey, timeoutMs = 30000) {
  if (!apiKey || apiKey === 'PASTE_YOUR_KEY_HERE') {
    throw createApiError(503, 'Gemini API key is not configured on the server.');
  }

  const ai = new GoogleGenAI({ apiKey });

  const requestPromise = ai.models.generateContent({
    model: env.geminiModel,
    contents: prompt,
    config: {
      systemInstruction: AI_SYSTEM_INSTRUCTION,
      temperature: 0.4,
    },
  });

  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Gemini request timed out')), timeoutMs)
  );

  try {
    const response = await Promise.race([requestPromise, timeoutPromise]);
    const text = response?.text?.trim();
    if (!text) {
      throw createApiError(502, 'Gemini AI returned an empty response.');
    }
    return text;
  } catch (err) {
    if (err.statusCode) throw err;
    throw mapGeminiError(err);
  }
}

export async function generateChatReply(message, apiKeyOverride) {
  const prompt = `User question: ${message}`;
  return callGeminiWithTimeout(prompt, apiKeyOverride);
}

export async function generatePersonalizedRecommendations(calculatedData, apiKeyOverride) {
  const { harvest, storage } = calculatedData;

  const prompt = `A household ran the JALRAKSHA deterministic calculators with these exact verified results (do NOT change or recalculate these numbers):
- Roof Area: ${harvest.roofArea} m² (${harvest.roofMaterial}, Runoff Coefficient: ${harvest.runoffCoefficient})
- Rainfall Input: ${harvest.rainfallMm} mm (${harvest.rainfallPeriod})
- Estimated Harvested Water: ${harvest.harvestedLiters.toLocaleString()} Litres (${harvest.kilolitres} kL)
- Household Members: ${storage.people} people
- Daily Water Requirement per Person: ${storage.dailyDemandPerPersonL} L/day
- Daily Household Demand: ${storage.dailyHouseholdDemandL.toLocaleString()} L/day
- Storage Duration: ${storage.storageDays} days
- Total Storage-Period Demand: ${storage.totalStorageDemandL.toLocaleString()} L (${storage.totalStorageDemandKl} kL)

Provide concise, practical advice under these 6 numbered headings:
1. Water conservation recommendations
2. Rooftop harvesting suggestions
3. Maintenance recommendations
4. Household water-saving suggestions
5. Storage planning considerations
6. Environmental awareness tips`;

  return callGeminiWithTimeout(prompt, apiKeyOverride);
}
