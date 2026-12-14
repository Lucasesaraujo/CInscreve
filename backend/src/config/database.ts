import mongoose from 'mongoose';
import logger from './logger';
import { env } from './env';

export async function connectDB(): Promise<void> {
  try {
    const uri = process.env.MONGO_URI || env.mongoUri;
    if (!uri) {
      throw new Error('MONGO_URI não definida.');
    }
    await mongoose.connect(uri);
    logger.info('Conexão realizada com sucesso!');
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error(`ERRO ao conectar! ${message}`, { error });
    throw error;
  }
}

export default connectDB;
