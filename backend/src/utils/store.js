import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '../..');
const dataPath = path.join(backendRoot, 'storage', 'data.json');

const DEFAULT_STORE = Object.freeze({
  users: [],
  memories: [],
  tasks: [],
  conversations: [],
  reminders: [],
  settings: [],
  integrations: [],
  audit: [],
});

let updateQueue = Promise.resolve();

function normalizeStore(value = {}) {
  return {
    users: Array.isArray(value.users) ? value.users : [],
    memories: Array.isArray(value.memories) ? value.memories : [],
    tasks: Array.isArray(value.tasks) ? value.tasks : [],
    conversations: Array.isArray(value.conversations) ? value.conversations : [],
    reminders: Array.isArray(value.reminders) ? value.reminders : [],
    settings: Array.isArray(value.settings) ? value.settings : [],
    integrations: Array.isArray(value.integrations) ? value.integrations : [],
    audit: Array.isArray(value.audit) ? value.audit : [],
  };
}

async function ensureStoreFile() {
  await fs.mkdir(path.dirname(dataPath), { recursive: true });

  try {
    await fs.access(dataPath);
  } catch {
    await fs.writeFile(
      dataPath,
      JSON.stringify(DEFAULT_STORE, null, 2),
      'utf8',
    );
  }
}

export async function readStore() {
  await ensureStoreFile();

  try {
    const raw = await fs.readFile(dataPath, 'utf8');

    if (!raw.trim()) {
      const fresh = normalizeStore();
      await fs.writeFile(dataPath, JSON.stringify(fresh, null, 2), 'utf8');
      return fresh;
    }

    const parsed = JSON.parse(raw);
    const normalized = normalizeStore(parsed);

    // Keep the file compatible when older JARVIS versions are opened.
    if (
      JSON.stringify(parsed) !== JSON.stringify(normalized)
    ) {
      await fs.writeFile(dataPath, JSON.stringify(normalized, null, 2), 'utf8');
    }

    return normalized;
  } catch (error) {
    console.error('JARVIS store read error:', error.message);
    throw Object.assign(
      new Error('Unable to read JARVIS local data store.'),
      { status: 500, cause: error },
    );
  }
}

export async function writeStore(data) {
  await ensureStoreFile();
  const normalized = normalizeStore(data);

  await fs.writeFile(
    dataPath,
    JSON.stringify(normalized, null, 2),
    'utf8',
  );

  return normalized;
}

export function updateStore(updater) {
  const run = updateQueue.then(async () => {
    const current = await readStore();
    const next = await updater(current);
    return writeStore(next ?? current);
  });

  // Do not permanently poison the queue after one failed write.
  updateQueue = run.catch(() => undefined);
  return run;
}

export function getStorePath() {
  return dataPath;
}
