import OpenAI from 'openai';
import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';
import { getUserAIConfig } from './ai-config.service.js';

function mockAnswer(message) {
  return `I received: “${message}”. JARVIS local fallback mode is active.`;
}

function shouldUseWeb(message, requested) {
  if (requested === true) return true;
  if (requested === false) return false;
  const text = String(message || '').toLowerCase();
  return /\b(today|latest|current|now|live|recent|news|price|weather|stock|score|schedule|update|online|2026)\b/.test(text);
}

function normalizeHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter((item) => item && (item.role === 'user' || item.role === 'assistant'))
    .slice(-12)
    .map((item) => ({ role: item.role, content: String(item.content || '') }));
}

function buildPrompt(message, history) {
  const system = [
    'You are JARVIS, a practical digital assistant inside a local application.',
    'Be accurate, clear, concise, and useful.',
    'Never claim that a computer action was completed unless a connected tool actually completed it.',
    'For current or time-sensitive questions, use Google Search when it is enabled.',
    'Prefer reliable and primary sources when search is used.',
    'Never reveal API keys, passwords, tokens, or private credentials.',
  ].join('\n');
  const historyText = normalizeHistory(history)
    .map((item) => `${item.role.toUpperCase()}: ${item.content}`)
    .join('\n');
  return `${system}\n\nConversation context:\n${historyText || '(none)'}\n\nUSER: ${message}`;
}

function extractGeminiSources(interaction) {
  const sources = [];
  for (const step of interaction?.steps || []) {
    for (const block of step?.content || []) {
      for (const annotation of block?.annotations || []) {
        if (annotation?.type === 'url_citation' && annotation.url) {
          if (!sources.some((item) => item.url === annotation.url)) {
            sources.push({ url: annotation.url, title: annotation.title || annotation.url });
          }
        }
      }
    }
  }
  return sources.slice(0, 10);
}

function extractOpenAISources(response) {
  const sources = [];
  for (const item of response?.output || []) {
    const candidates = item?.action?.sources || item?.sources || [];
    for (const source of candidates) {
      const url = source?.url || source?.source?.url;
      if (url && !sources.some((entry) => entry.url === url)) {
        sources.push({ url, title: source?.title || url });
      }
    }
    for (const content of item?.content || []) {
      for (const annotation of content?.annotations || []) {
        const url = annotation?.url || annotation?.source?.url;
        if (url && !sources.some((entry) => entry.url === url)) {
          sources.push({ url, title: annotation?.title || url });
        }
      }
    }
  }
  return sources.slice(0, 10);
}

function classifyProviderError(error, provider) {
  const status = Number(error?.status) || 502;
  const code = String(error?.code || error?.error?.code || '').toLowerCase();
  const rawMessage = String(error?.message || `${provider} request failed.`);

  if (status === 401 || /invalid.*api.?key|incorrect api key|unauthorized/i.test(rawMessage) || code === 'invalid_api_key') {
    return Object.assign(new Error(
      `${provider === 'gemini' ? 'Google Gemini' : 'OpenAI'} rejected the API key. Check the correct API project and backend/.env.`
    ), { status: 401, code: 'invalid_api_key', provider });
  }

  if (status === 429) {
    const quota = /insufficient quota|billing|credits|usage limit|quota/i.test(rawMessage) || code === 'insufficient_quota';
    if (quota) {
      return Object.assign(new Error(
        `${provider === 'gemini' ? 'Gemini' : 'OpenAI'} quota/billing is unavailable for this project. Check usage limits or billing.`
      ), { status: 429, code: 'insufficient_quota', provider });
    }
    return Object.assign(new Error(
      `${provider === 'gemini' ? 'Gemini' : 'OpenAI'} rate limit reached. Wait a moment and try again.`
    ), { status: 429, code: 'rate_limit_exceeded', provider });
  }

  return Object.assign(new Error(`${provider} request failed (${status}). ${rawMessage}`), {
    status,
    code: code || 'ai_request_failed',
    provider,
  });
}

async function requestOpenAI(message, history, webEnabled, cfg) {
  if (!cfg.openaiApiKey) throw Object.assign(new Error('OPENAI_API_KEY is missing.'), { status: 503, code: 'openai_not_configured' });
  const client = new OpenAI({ apiKey: cfg.openaiApiKey });
  const payload = {
    model: cfg.openaiModel,
    input: [
      ...normalizeHistory(history),
      { role: 'user', content: buildPrompt(message, history) },
    ],
    reasoning: { effort: 'low' },
    text: { verbosity: 'medium' },
    ...(webEnabled ? { tools: [{ type: 'web_search' }] } : {}),
  };

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await client.responses.create(payload);
      return {
        text: response.output_text || 'No response returned by the OpenAI model.',
        provider: 'openai',
        model: cfg.openaiModel,
        webUsed: webEnabled,
        sources: extractOpenAISources(response),
      };
    } catch (error) {
      const retryable = Number(error?.status) === 429 && !/insufficient quota|billing|credits|usage limit|quota/i.test(String(error?.message || ''));
      if (!retryable || attempt === 3) throw classifyProviderError(error, 'OpenAI');
      await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** (attempt - 1)));
    }
  }
}

async function requestGemini(message, history, webEnabled, cfg) {
  if (!cfg.geminiApiKey) {
    throw Object.assign(new Error('GEMINI_API_KEY is missing.'), {
      status: 503,
      code: 'gemini_not_configured',
    });
  }

  const client = new GoogleGenAI({ apiKey: cfg.geminiApiKey });
  const contents = [
    ...normalizeHistory(history).map((item) => ({
      role: item.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: item.content }],
    })),
    { role: 'user', parts: [{ text: message }] },
  ];

  const config = {
    systemInstruction: [
      'You are JARVIS, a practical digital assistant inside a local application.',
      'Be accurate, clear, useful, and honest about limitations.',
      'Never claim a computer action completed unless a connected tool actually completed it.',
      'For current or time-sensitive questions, use Google Search when enabled.',
      'Prefer reliable and primary sources when search is used.',
      'Never reveal API keys, passwords, tokens, or private credentials.',
    ].join('\\n'),
    ...(webEnabled ? { tools: [{ googleSearch: {} }] } : {}),
  };

  try {
    const response = await client.models.generateContent({
      model: cfg.geminiModel,
      contents,
      config,
    });

    const grounding = response?.candidates?.[0]?.groundingMetadata;
    const sources = [];
    for (const chunk of grounding?.groundingChunks || []) {
      const uri = chunk?.web?.uri || chunk?.web?.url;
      const title = chunk?.web?.title || uri;
      if (uri && !sources.some((item) => item.url === uri)) {
        sources.push({ url: uri, title });
      }
    }

    return {
      text: response?.text || 'No response returned by Gemini.',
      provider: 'gemini',
      model: cfg.geminiModel,
      webUsed: webEnabled,
      sources: sources.slice(0, 10),
    };
  } catch (error) {
    const messageText = String(error?.message || '');
    const status = Number(error?.status) || Number(error?.response?.status) || 0;

    // Retry transient failures caused by network hiccups or temporary gateway errors.
    const retryable = status === 429 || status >= 500 || /fetch failed|econnreset|etimedout|socket hang up|network/i.test(messageText);
    if (retryable) {
      for (let attempt = 1; attempt <= 2; attempt += 1) {
        await new Promise((resolve) => setTimeout(resolve, 800 * attempt));
        try {
          const retry = await client.models.generateContent({
            model: cfg.geminiModel,
            contents,
            config,
          });
          return {
            text: retry?.text || 'No response returned by Gemini.',
            provider: 'gemini',
            model: cfg.geminiModel,
            webUsed: webEnabled,
            sources: [],
          };
        } catch (retryError) {
          if (attempt === 2) throw retryError;
        }
      }
    }

    throw error;
  }
}
export async function chat({ message, history = [], useWeb, userId = 'demo' } = {}) {
  const prompt = String(message || '').trim();
  if (!prompt) throw Object.assign(new Error('Message is required.'), { status: 400 });

  const cfg = await getUserAIConfig(userId);
  const webEnabled = cfg.enableWebSearch && shouldUseWeb(prompt, useWeb);

  if (cfg.aiProvider === 'mock') {
    return { text: mockAnswer(prompt), provider: 'mock', model: null, webUsed: false, sources: [] };
  }

  if (cfg.aiProvider === 'gemini') {
    try {
      return await requestGemini(prompt, history, webEnabled, cfg);
    } catch (error) {
      throw classifyProviderError(error, 'Gemini');
    }
  }

  if (cfg.aiProvider === 'openai') {
    try {
      return await requestOpenAI(prompt, history, webEnabled, cfg);
    } catch (error) {
      if (error?.status && error?.code) throw error;
      throw classifyProviderError(error, 'OpenAI');
    }
  }

  // auto: prefer Gemini, then OpenAI, then a controlled fallback.
  const attempts = [];
  if (cfg.geminiApiKey) attempts.push(() => requestGemini(prompt, history, webEnabled, cfg));
  if (cfg.openaiApiKey) attempts.push(() => requestOpenAI(prompt, history, webEnabled, cfg));

  let lastError;
  for (const attempt of attempts) {
    try {
      return await attempt();
    } catch (error) {
      lastError = error;
      if (error?.status === 429 && error?.code === 'insufficient_quota') continue;
      if (error?.status === 401) continue;
    }
  }

  if (cfg.fallbackToMockOnQuota && lastError?.status === 429) {
    return { text: `AI provider quota is unavailable. Local fallback: ${mockAnswer(prompt)}`, provider: 'mock-fallback', model: null, webUsed: false, sources: [] };
  }

  if (lastError) throw lastError;
  throw Object.assign(new Error('No AI provider is configured. Add GEMINI_API_KEY or OPENAI_API_KEY to backend/.env.'), { status: 503, code: 'no_ai_provider' });
}
