// src/config/env.ts
import * as dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

// Validate required environment variables
const requiredEnvVars = [
  'FREELLAPI_URL',
  'FREELLAPI_API_KEY',
  'GITHUB_TOKEN',
  'WEBHOOK_SECRET'
];

const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
if (missingVars.length > 0) {
  throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
}

export const config = {
  freellmApiUrl: process.env.FREELLAPI_URL!,
  freellmApiKey: process.env.FREELLAPI_API_KEY!,
  freellmModel: process.env.FREELLM_MODEL || 'llama3',
  githubToken: process.env.GITHUB_TOKEN!,
  webhookSecret: process.env.WEBHOOK_SECRET!,
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development'
};