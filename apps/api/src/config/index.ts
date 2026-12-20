import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '4000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || 'mongodb://localhost:27017/papermind',
  mongoDbName: process.env.MONGODB_DB_NAME || 'papermind',
  jwtSecret: process.env.JWT_SECRET || 'papermind-jwt-secret-key-32bytes-min-prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  aiServiceUrl: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  defaultAiProvider: process.env.DEFAULT_AI_PROVIDER || 'mock',
  uploadDir: path.resolve(process.cwd(), process.env.UPLOAD_DIR || '../../uploads')
};
