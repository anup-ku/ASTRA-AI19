import { readStore } from '../utils/store.js';
import { env } from '../config/env.js';

export async function getUserAIConfig(userId = 'demo') {
  const db = await readStore();
  const row = db.settings.find((s) => s.userId === userId);
  const data = row?.data || {};

  const providerRaw = String(data.aiProvider || env.aiProvider || 'auto').toLowerCase();
  const provider = ['openai', 'gemini', 'auto', 'mock'].includes(providerRaw) ? providerRaw : 'auto';

  return {
    aiProvider: provider,
    openaiApiKey: String(data.openaiApiKey || env.openaiApiKey || '').trim(),
    openaiModel: String(data.aiModel || env.openaiModel || 'gpt-5.6-luna'),
    geminiApiKey: String(data.geminiApiKey || env.geminiApiKey || '').trim(),
    geminiModel: String(data.aiModel || env.geminiModel || 'gemini-3.7-flash'),
    enableWebSearch: typeof data.webSearch === 'boolean' ? data.webSearch : env.enableWebSearch,
    fallbackToMockOnQuota: env.fallbackToMockOnQuota,
  };
}

export function maskSecret(value = '') {
  const text = String(value || '');
  if (!text) return '';
  if (text.length <= 10) return '••••••••';
  return `${text.slice(0, 6)}••••••••${text.slice(-4)}`;
}
