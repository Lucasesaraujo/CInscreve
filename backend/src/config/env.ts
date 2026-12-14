import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const isTest = nodeEnv === 'test';
const isProduction = nodeEnv === 'production';

export const env = {
  nodeEnv,
  isTest,
  isProduction,
  port: Number.parseInt(process.env.PORT || '3002', 10) || 3002,
  mongoUri: process.env.MONGO_URI || (isTest ? 'mongodb://127.0.0.1:27017/cinscreve_test' : ''),
  jwtSecret: process.env.JWT_SECRET || (isTest ? 'test-jwt-secret' : ''),
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || (isTest ? 'test-refresh-secret' : ''),
  externalAuthApiUrl: process.env.EXTERNAL_AUTH_API_URL || '',
  corsOrigins: process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
    : ['http://localhost:5002'],
  reportThreshold: Number.parseInt(process.env.REPORT_THRESHOLD || '5', 10) || 5,
  enableDevAuth: process.env.ENABLE_DEV_AUTH === 'true',
  enableSwagger: process.env.ENABLE_SWAGGER === 'true',
};

export function validateProductionEnv(): void {
  if (process.env.NODE_ENV !== 'production') return;

  const requiredVars = ['MONGO_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET'];
  const missing = requiredVars.filter((key) => !process.env[key]?.trim());

  if (missing.length > 0) {
    throw new Error(`Variáveis obrigatórias ausentes em produção: ${missing.join(', ')}`);
  }
}

export function getJwtSecret(): string {
  return process.env.JWT_SECRET || env.jwtSecret;
}

export function getJwtRefreshSecret(): string {
  return process.env.JWT_REFRESH_SECRET || env.jwtRefreshSecret;
}

export function getReportThreshold(): number {
  const parsed = Number.parseInt(process.env.REPORT_THRESHOLD || '5', 10);
  return Number.isNaN(parsed) || parsed < 1 ? 5 : parsed;
}

export function getCorsOrigins(): string[] {
  if (process.env.CORS_ORIGINS) {
    return process.env.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean);
  }
  return ['http://localhost:5002'];
}
