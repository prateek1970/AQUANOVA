import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { requestLogger } from './middleware/rateLimiter.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import healthRoutes from './routes/healthRoutes.js';
import calculatorRoutes from './routes/calculatorRoutes.js';
import storageRoutes from './routes/storageRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import historyRoutes from './routes/historyRoutes.js';
import rainfallRoutes from './routes/rainfallRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, '../../client/dist');

const app = express();

app.use(
  cors({
    origin: env.clientOrigin,
  })
);
app.use(express.json({ limit: env.jsonBodyLimit }));
app.use(requestLogger);

app.use('/api/health', healthRoutes);
app.use('/api/calculate', calculatorRoutes);
app.use('/api/storage-estimate', storageRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/rainfall', rainfallRoutes);

app.use('/api', notFoundHandler);

if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
} else {
  app.use(notFoundHandler);
}

app.use(errorHandler);

export default app;
