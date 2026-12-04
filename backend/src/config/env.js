import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '../..');
const envPath = path.join(backendRoot, '.env');

dotenv.config({ path: envPath });

const providerRaw = String(process.env.AI_PROVIDER || 'auto').trim().toLowerCase();
const provider = ['openai', 'gemini', 'auto', 'mock'].includes(providerRaw) ? providerRaw : 'auto';

export const env = {
  envPath,
  port: Number(process.env.PORT || 5000),
  host: process.env.HOST || '127.0.0.1',
  clientUrl: process.env.CLIENT_URL || 'http://127.0.0.1:5173',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',

  aiProvider: provider,
  openaiApiKey: String(process.env.OPENAI_API_KEY || process.env.AI_API_KEY || '').trim(),
  openaiModel: process.env.OPENAI_MODEL || process.env.AI_MODEL || 'gpt-5.6-luna',
  geminiApiKey: String(process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.7-flash',
  fallbackToMockOnQuota: String(process.env.AI_FALLBACK_TO_MOCK_ON_QUOTA || 'false').toLowerCase() === 'true',
  enableWebSearch: String(process.env.AI_ENABLE_WEB_SEARCH ?? 'true').toLowerCase() === 'true',

  uploadDir: process.env.UPLOAD_DIR || 'storage/uploads',
  maxFileMb: Number(process.env.MAX_FILE_MB || 20),
};

export function getAIStatus() {
  const activeKey = env.aiProvider === 'gemini'
    ? env.geminiApiKey
    : env.aiProvider === 'openai'
      ? env.openaiApiKey
      : env.geminiApiKey || env.openaiApiKey;
  const activeModel = env.aiProvider === 'gemini'
    ? env.geminiModel
    : env.aiProvider === 'openai'
      ? env.openaiModel
      : env.geminiApiKey
        ? env.geminiModel
        : env.openaiModel;

  return {
    provider: env.aiProvider,
    activeProvider: env.aiProvider === 'auto'
      ? (env.geminiApiKey ? 'gemini' : env.openaiApiKey ? 'openai' : 'mock')
      : env.aiProvider,
    model: activeModel,
    keyLoaded: Boolean(activeKey),
    geminiKeyLoaded: Boolean(env.geminiApiKey),
    openaiKeyLoaded: Boolean(env.openaiApiKey),
    webSearchEnabled: env.enableWebSearch,
    fallbackToMockOnQuota: env.fallbackToMockOnQuota,
    geminiModel: env.geminiModel,
    openaiModel: env.openaiModel,
    envFile: env.envPath,
  };
}
