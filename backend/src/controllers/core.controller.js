import os from 'node:os';
import { chat } from '../services/ai.service.js';
import { getWorkers } from '../workers/registry.js';
import { listTasks, createTask, cancelTask } from '../services/task.service.js';
import { listMemories, addMemory, deleteMemory } from '../services/memory.service.js';
import { listFiles, deleteFile, analyzeFile } from '../services/file.service.js';
import { inferActionFromText, executeAction } from '../services/action.service.js';
import { listReminders, createReminder, deleteReminder } from '../services/reminder.service.js';
import { getSettings, saveSettings, clearAIKey } from '../services/settings.service.js';
import { getUserAIConfig, maskSecret } from '../services/ai-config.service.js';
import OpenAI from 'openai';
import { GoogleGenAI } from '@google/genai';
import { listIntegrations, saveIntegration } from '../services/integration.service.js';
import {
  saveConversationMessage,
  listConversations,
  exportData,
  toCsv,
  exportUploadManifest,
} from '../services/data.service.js';

export async function health(_req, res) {
  res.json({
    success: true,
    service: 'JARVIS API',
    time: new Date().toISOString(),
  });
}

export async function system(_req, res) {
  const total = os.totalmem();
  const free = os.freemem();
  const ramUsed = total > 0 ? Math.round((1 - free / total) * 100) : 0;
  const load = os.loadavg()[0] || 0;
  const cores = os.cpus().length || 1;

  res.json({
    cpu: Math.min(100, Math.round((load / cores) * 100)),
    cores,
    ramUsed,
    totalMemory: total,
    freeMemory: free,
    diskUsed: null,
    network: 'online',
    temperature: null,
    platform: os.platform(),
    uptime: os.uptime(),
  });
}

const chatInFlight = new Map();
const chatLastRequest = new Map();

export async function chatController(req, res, next) {
  try {
    const userId = req.user?.id || 'demo';
    const message = String(req.body?.message || '').trim();
    if (!message) return res.status(400).json({ success: false, message: 'Message is required.' });

    if (chatInFlight.has(userId)) {
      return res.status(409).json({ success: false, message: 'JARVIS is already processing your previous request. Please wait a moment.' });
    }

    const now = Date.now();
    const last = chatLastRequest.get(userId) || 0;
    if (now - last < 1200) {
      const retryAfterMs = Math.max(0, 1200 - (now - last));
      res.set('Retry-After', String(Math.max(1, Math.ceil(retryAfterMs / 1000))));
      return res.status(429).json({ success: false, message: 'Please wait a moment before sending another message.', retryAfterMs });
    }

    chatLastRequest.set(userId, now);
    chatInFlight.set(userId, true);
    const result = await chat({ ...(req.body || {}), message, userId });
    const content = req.body?.message || '';

    await saveConversationMessage({
      userId,
      role: 'user',
      content,
      provider: result.provider,
      model: result.model,
      webUsed: result.webUsed,
      sources: result.sources,
    });

    await saveConversationMessage({
      userId,
      role: 'assistant',
      content: result.text,
      provider: result.provider,
      model: result.model,
      webUsed: result.webUsed,
      sources: result.sources,
    });

    res.json({ success: true, ...result });
  } catch (error) {
    if (Number(error?.status) === 429) {
      res.set('Retry-After', String(error?.retryAfter || 3));
    }
    next(error);
  } finally {
    const userId = req.user?.id || 'demo';
    chatInFlight.delete(userId);
  }
}

export async function workers(_req, res) {
  res.json({ success: true, data: getWorkers() });
}

export async function tasks(req, res, next) {
  try {
    res.json({
      success: true,
      data: await listTasks(req.user?.id || 'demo'),
    });
  } catch (error) {
    next(error);
  }
}

export async function taskCreate(req, res, next) {
  try {
    const task = await createTask(
      req.body || {},
      req.app.get('io'),
      req.user?.id || 'demo',
    );
    res.status(201).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
}

export async function taskCancel(req, res, next) {
  try {
    const task = await cancelTask(req.user?.id || 'demo', req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }
    req.app.get('io')?.emit('task:update', task);
    return res.json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
}

export async function memories(req, res, next) {
  try {
    res.json({ success: true, data: await listMemories(req.user?.id || 'demo') });
  } catch (error) {
    next(error);
  }
}

export async function memoryCreate(req, res, next) {
  try {
    const content = String(req.body?.content || '').trim();
    if (!content) {
      return res.status(400).json({
        success: false,
        message: 'Memory content is required.',
      });
    }

    const memory = await addMemory(
      req.user?.id || 'demo',
      content,
      req.body?.category || 'general',
    );

    res.status(201).json({ success: true, data: memory });
  } catch (error) {
    next(error);
  }
}

export async function memoryDelete(req, res, next) {
  try {
    await deleteMemory(req.user?.id || 'demo', req.params.id);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

export async function files(_req, res, next) {
  try {
    res.json({ success: true, data: await listFiles() });
  } catch (error) {
    next(error);
  }
}

export async function fileAnalyze(req, res, next) {
  try {
    const data = await analyzeFile(req.params.name);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function fileDelete(req, res, next) {
  try {
    await deleteFile(req.params.name);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

export async function conversations(req, res, next) {
  try {
    res.json({
      success: true,
      data: await listConversations(req.user?.id || 'demo'),
    });
  } catch (error) {
    next(error);
  }
}

export async function exportJson(req, res, next) {
  try {
    const data = await exportData(req.user?.id || 'demo');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=jarvis-export-${new Date().toISOString().slice(0, 10)}.json`,
    );
    res.send(JSON.stringify(data, null, 2));
  } catch (error) {
    next(error);
  }
}

export async function exportCsv(req, res, next) {
  try {
    const data = await exportData(req.user?.id || 'demo');
    const dataset = String(req.query.dataset || 'conversations');
    const maps = {
      conversations: {
        rows: data.conversations,
        cols: ['id', 'role', 'content', 'provider', 'model', 'webUsed', 'createdAt'],
      },
      tasks: {
        rows: data.tasks,
        cols: ['id', 'title', 'worker', 'status', 'progress', 'createdAt'],
      },
      memories: {
        rows: data.memories,
        cols: ['id', 'category', 'content', 'createdAt'],
      },
      reminders: {
        rows: data.reminders,
        cols: ['id', 'title', 'notes', 'whenAt', 'done', 'createdAt'],
      },
    };

    const picked = maps[dataset] || maps.conversations;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=jarvis-${dataset}-${new Date().toISOString().slice(0, 10)}.csv`,
    );
    res.send(toCsv(picked.rows, picked.cols));
  } catch (error) {
    next(error);
  }
}

export async function uploadManifest(_req, res, next) {
  try {
    res.json({ success: true, data: await exportUploadManifest() });
  } catch (error) {
    next(error);
  }
}

export async function actions(req, res, next) {
  try {
    const text = String(req.body?.text || req.body?.message || '').trim();
    let action = String(req.body?.action || '').trim();
    let params = req.body?.params && typeof req.body.params === 'object'
      ? req.body.params
      : {};

    if (!action && text) {
      const inferred = inferActionFromText(text);
      action = inferred?.action || '';
      params = inferred?.params || {};
    }

    if (!action) {
      return res.status(400).json({
        success: false,
        message: 'No approved local action could be inferred from the request.',
      });
    }

    const result = await executeAction({
      userId: req.user?.id || 'demo',
      action,
      params,
      io: req.app.get('io'),
    });

    res.json({ success: true, action, data: result });
  } catch (error) {
    next(error);
  }
}

export async function reminders(req, res, next) {
  try {
    res.json({
      success: true,
      data: await listReminders(req.user?.id || 'demo'),
    });
  } catch (error) {
    next(error);
  }
}

export async function reminderCreate(req, res, next) {
  try {
    const reminder = await createReminder(req.user?.id || 'demo', req.body || {});
    res.status(201).json({ success: true, data: reminder });
  } catch (error) {
    next(error);
  }
}

export async function reminderDelete(req, res, next) {
  try {
    await deleteReminder(req.user?.id || 'demo', req.params.id);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

export async function settings(req, res, next) {
  try {
    res.json({
      success: true,
      data: await getSettings(req.user?.id || 'demo'),
    });
  } catch (error) {
    next(error);
  }
}

export async function settingsSave(req, res, next) {
  try {
    res.json({
      success: true,
      data: await saveSettings(req.user?.id || 'demo', req.body || {}),
    });
  } catch (error) {
    next(error);
  }
}

export async function aiConfigStatus(req, res, next) {
  try {
    const cfg = await getUserAIConfig(req.user?.id || 'demo');
    res.json({
      success: true,
      data: {
        provider: cfg.aiProvider,
        model: cfg.aiProvider === 'openai' ? cfg.openaiModel : cfg.geminiModel,
        geminiKeyConfigured: Boolean(cfg.geminiApiKey),
        geminiKeyPreview: maskSecret(cfg.geminiApiKey),
        openaiKeyConfigured: Boolean(cfg.openaiApiKey),
        openaiKeyPreview: maskSecret(cfg.openaiApiKey),
        webSearchEnabled: cfg.enableWebSearch,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function aiConfigTest(req, res, next) {
  try {
    const userId = req.user?.id || 'demo';
    const cfg = await getUserAIConfig(userId);
    const provider = String(req.body?.provider || cfg.aiProvider || '').toLowerCase();

    if (provider === 'gemini') {
      if (!cfg.geminiApiKey) return res.status(400).json({ success: false, message: 'Google Gemini API key is not configured.' });
      const client = new GoogleGenAI({ apiKey: cfg.geminiApiKey });
      const response = await client.models.generateContent({
        model: cfg.geminiModel,
        contents: 'Reply with exactly: JARVIS connection OK',
      });
      return res.json({ success: true, provider: 'gemini', model: cfg.geminiModel, message: response?.text || 'JARVIS connection OK' });
    }

    if (provider === 'openai') {
      if (!cfg.openaiApiKey) return res.status(400).json({ success: false, message: 'OpenAI API key is not configured.' });
      const client = new OpenAI({ apiKey: cfg.openaiApiKey });
      const response = await client.responses.create({
        model: cfg.openaiModel,
        input: 'Reply with exactly: JARVIS connection OK',
      });
      return res.json({ success: true, provider: 'openai', model: cfg.openaiModel, message: response?.output_text || 'JARVIS connection OK' });
    }

    return res.status(400).json({ success: false, message: 'Choose Gemini or OpenAI for the connection test.' });
  } catch (error) {
    next(error);
  }
}

export async function aiConfigClear(req, res, next) {
  try {
    const provider = String(req.params.provider || '').toLowerCase();
    if (!['gemini', 'openai'].includes(provider)) {
      return res.status(400).json({ success: false, message: 'Provider must be gemini or openai.' });
    }
    const data = await clearAIKey(req.user?.id || 'demo', provider);
    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function integrations(req, res, next) {
  try {
    res.json({
      success: true,
      data: await listIntegrations(req.user?.id || 'demo'),
    });
  } catch (error) {
    next(error);
  }
}

export async function integrationSave(req, res, next) {
  try {
    const id = String(req.params.id || '').trim();
    if (!id) {
      return res.status(400).json({ success: false, message: 'Integration id is required.' });
    }

    const result = await saveIntegration(
      req.user?.id || 'demo',
      id,
      req.body || {},
    );

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function stats(req, res, next) {
  try {
    const userId = req.user?.id || 'demo';
    const conversations = await listConversations(userId);
    const tasksForUser = await listTasks(userId);
    const memoriesForUser = await listMemories(userId);
    const remindersForUser = await listReminders(userId);
    const filesForUser = await listFiles();

    res.json({
      success: true,
      data: {
        messages: conversations.length,
        tasks: tasksForUser.length,
        memories: memoriesForUser.length,
        reminders: remindersForUser.length,
        files: filesForUser.length,
      },
    });
  } catch (error) {
    next(error);
  }
}
