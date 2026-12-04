import { readStore, updateStore } from '../utils/store.js';

function maskSecret(value = '') {
  const text = String(value || '').trim();
  if (!text) return '';
  if (text.length <= 10) return '••••••••';
  return `${text.slice(0, 6)}••••••••${text.slice(-4)}`;
}

function sanitizeSettings(data = {}) {
  const copy = { ...data };
  delete copy.geminiApiKey;
  delete copy.openaiApiKey;
  return copy;
}

export async function getSettings(userId = 'demo') {
  const db = await readStore();
  const existing = db.settings.find((s) => s.userId === userId);
  const data = existing?.data || {
    language: 'en-IN',
    voiceReply: true,
    webSearch: true,
    compactMode: false,
    confirmSystemActions: true,
    theme: 'dark',
    aiProvider: 'gemini',
    aiModel: '',
  };

  return {
    ...sanitizeSettings(data),
    ai: {
      provider: data.aiProvider || 'gemini',
      model: data.aiModel || '',
      geminiKeyConfigured: Boolean(data.geminiApiKey),
      openaiKeyConfigured: Boolean(data.openaiApiKey),
      geminiKeyPreview: maskSecret(data.geminiApiKey),
      openaiKeyPreview: maskSecret(data.openaiApiKey),
    },
  };
}

export async function getAISettings(userId = 'demo') {
  const db = await readStore();
  const existing = db.settings.find((s) => s.userId === userId);
  const data = existing?.data || {};
  return {
    provider: data.aiProvider || 'gemini',
    model: data.aiModel || '',
    geminiApiKey: String(data.geminiApiKey || ''),
    openaiApiKey: String(data.openaiApiKey || ''),
  };
}

export async function saveSettings(userId, data = {}) {
  const db = await readStore();
  const existing = db.settings.find((s) => s.userId === userId);
  const current = existing?.data || {
    language: 'en-IN',
    voiceReply: true,
    webSearch: true,
    compactMode: false,
    confirmSystemActions: true,
    theme: 'dark',
    aiProvider: 'gemini',
    aiModel: '',
    geminiApiKey: '',
    openaiApiKey: '',
  };

  const next = { ...current, ...data };

  // Do not overwrite a configured secret with an empty value from the UI.
  if (data.geminiApiKey === '') next.geminiApiKey = current.geminiApiKey || '';
  if (data.openaiApiKey === '') next.openaiApiKey = current.openaiApiKey || '';

  // Never persist accidental full-secret preview fields.
  delete next.geminiKeyPreview;
  delete next.openaiKeyPreview;

  await updateStore((store) => ({
    ...store,
    settings: [
      ...store.settings.filter((s) => s.userId !== userId),
      {
        userId,
        data: next,
        updatedAt: new Date().toISOString(),
      },
    ],
  }));

  return getSettings(userId);
}

export async function clearAIKey(userId, provider) {
  const current = await getAISettings(userId);
  const patch = provider === 'openai'
    ? { openaiApiKey: '' }
    : { geminiApiKey: '' };
  const next = { ...current, ...patch };
  const db = await readStore();
  const existing = db.settings.find((s) => s.userId === userId);
  const existingData = existing?.data || {};
  await updateStore((store) => ({
    ...store,
    settings: [
      ...store.settings.filter((s) => s.userId !== userId),
      {
        userId,
        data: { ...existingData, ...patch },
        updatedAt: new Date().toISOString(),
      },
    ],
  }));
  return getSettings(userId);
}

export function maskApiKey(value = '') {
  return maskSecret(value);
}
