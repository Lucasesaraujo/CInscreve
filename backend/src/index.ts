import type http from 'http';
import mongoose from 'mongoose';
import app from './app';
import { connectDB } from './config/database';
import logger from './config/logger';
import { env } from './config/env';

let server: http.Server | null = null;

async function shutdown(signal: string): Promise<void> {
  logger.info(`Recebido ${signal}. Encerrando servidor com segurança...`);
  if (server) {
    await new Promise<void>((resolve) => {
      server?.close(() => resolve());
    });
  }
  await mongoose.disconnect();
  logger.info('Servidor e MongoDB encerrados.');
  process.exit(0);
}

async function startServer(): Promise<void> {
  try {
    await connectDB();
    server = app.listen(env.port, '0.0.0.0', () => {
      logger.info(`Servidor rodando em http://localhost:${env.port}`);
    });

    process.on('SIGTERM', () => {
      void shutdown('SIGTERM');
    });
    process.on('SIGINT', () => {
      void shutdown('SIGINT');
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error(`Falha ao iniciar servidor: ${message}`);
    process.exit(1);
  }
}

void startServer();
