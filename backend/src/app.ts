import path from 'path';
import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import mongoose from 'mongoose';
import swaggerUi from 'swagger-ui-express';
import logger from './config/logger';
import { getCorsOrigins } from './config/env';
import { swaggerSpec } from './config/swagger';
import { requestIdMiddleware } from './middlewares/requestId';
import { csrfProtection } from './middlewares/csrfProtection';
import editalRoutes from './routes/editalRoutes';
import userRoutes from './routes/userRoutes';
import authRoutes from './routes/authRoutes';

const app = express();

app.set('trust proxy', 1);
app.use(requestIdMiddleware);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);

app.use(
  cors({
    origin: (_origin, callback) => callback(null, true),
    credentials: true,
  })
);

// Restringe origens explicitamente via CORS quando origin está presente
app.use((req, res, next) => {
  const origin = req.header('origin');
  if (origin && !getCorsOrigins().includes(origin)) {
    res.removeHeader('Access-Control-Allow-Origin');
  }
  next();
});

app.use('/assets', express.static(path.resolve(__dirname, '..', 'assets')));

app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use(csrfProtection);

app.get('/health', (_req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.status(dbConnected ? 200 : 503).json({
    status: dbConnected ? 'ok' : 'degraded',
    db: dbConnected ? 'connected' : 'disconnected',
    uptime: process.uptime(),
  });
});

app.get('/api/docs.json', (_req, res) => {
  res.json(swaggerSpec);
});
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/editais', editalRoutes);
app.use('/user', userRoutes);
app.use('/api/auth', authRoutes);

interface AppError extends Error {
  status?: number;
  code?: number;
  errors?: unknown;
  keyValue?: Record<string, unknown>;
}

app.use((err: AppError, req: Request, res: Response, _next: NextFunction) => {
  logger.error(`Erro inesperado: ${err.message}`, {
    requestId: req.requestId,
    stack: err.stack,
    requestUrl: req.originalUrl,
    requestMethod: req.method,
    ip: req.ip,
  });

  if (err.name === 'ValidationError') {
    res.status(400).json({ erro: err.message, detalhes: err.errors });
    return;
  }
  if (err.name === 'CastError') {
    res.status(400).json({ erro: 'ID inválido' });
    return;
  }
  if (err.status) {
    res.status(err.status).json({ erro: err.message });
    return;
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'campo';
    res.status(409).json({ erro: `O ${field} já está em uso.`, campo: field });
    return;
  }

  res.status(500).json({ erro: 'Erro interno do servidor.' });
});

export default app;
