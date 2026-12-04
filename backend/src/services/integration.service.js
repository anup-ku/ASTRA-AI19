import crypto from 'node:crypto';
import { readStore, updateStore } from '../utils/store.js';

const catalog = [
  { id: 'web', name: 'Web Search', description: 'OpenAI web search for current information.', status: 'ready' },
  { id: 'local-computer', name: 'Local Computer', description: 'Safe local actions such as opening VS Code/websites and launching Snipping Tool.', status: 'ready' },
  { id: 'email', name: 'Email', description: 'Email drafting is local; real Gmail/Outlook sending requires credentials.', status: 'configurable' },
  { id: 'calendar', name: 'Calendar', description: 'Local JARVIS reminders are active; Google/Microsoft OAuth requires credentials.', status: 'configurable' },
  { id: 'github', name: 'GitHub', description: 'Connector slot for repository workflows; add a token to enable API actions.', status: 'configurable' },
];

export async function listIntegrations(userId='demo') {
  const db = await readStore();
  const saved = db.integrations.filter((i)=>i.userId===userId);
  return catalog.map((item)=>({ ...item, ...(saved.find((s)=>s.integrationId===item.id)?.data || {}) }));
}

export async function saveIntegration(userId, integrationId, data={}) {
  const record = { id: crypto.randomUUID(), userId, integrationId, data, updatedAt: new Date().toISOString() };
  await updateStore((db)=>({ ...db, integrations: [...db.integrations.filter((i)=>!(i.userId===userId && i.integrationId===integrationId)), record] }));
  return record;
}
