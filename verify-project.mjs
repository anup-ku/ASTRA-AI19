import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const required = [
  'backend/src/server.js',
  'backend/src/config/env.js',
  'backend/src/utils/store.js',
  'backend/src/services/ai.service.js',
  'backend/src/services/auth.service.js',
  'backend/src/controllers/core.controller.js',
  'backend/src/routes/auth.routes.js',
  'backend/src/routes/core.routes.js',
  'frontend/src/App.jsx',
  'frontend/src/pages/Dashboard.jsx',
];

const missing = required.filter((p) => !fs.existsSync(path.join(root, p)));
if (missing.length) {
  console.error('Missing required files:', missing);
  process.exit(1);
}

const routeFile = fs.readFileSync(path.join(root, 'backend/src/routes/core.routes.js'), 'utf8');
const controllerFile = fs.readFileSync(path.join(root, 'backend/src/controllers/core.controller.js'), 'utf8');
const referencedHandlers = [...routeFile.matchAll(/c\.([A-Za-z0-9_]+)/g)].map((m) => m[1]);
const exportedHandlers = new Set([
  ...[...controllerFile.matchAll(/export\s+async\s+function\s+([A-Za-z0-9_]+)/g)].map((m) => m[1]),
  ...[...controllerFile.matchAll(/export\s+function\s+([A-Za-z0-9_]+)/g)].map((m) => m[1]),
]);

const missingHandlers = [...new Set(referencedHandlers)].filter((name) => !exportedHandlers.has(name));
if (missingHandlers.length) {
  console.error('Missing route handlers:', missingHandlers);
  process.exit(1);
}

const store = fs.readFileSync(path.join(root, 'backend/src/utils/store.js'), 'utf8');
for (const name of ['readStore', 'writeStore', 'updateStore']) {
  if (!new RegExp(`export\\s+(?:async\\s+)?function\\s+${name}\\b`).test(store)) {
    console.error(`Missing store export: ${name}`);
    process.exit(1);
  }
}

const env = fs.readFileSync(path.join(root, 'backend/src/config/env.js'), 'utf8');
if (!env.includes("dotenv.config")) {
  console.error('dotenv loading is missing from backend/src/config/env.js');
  process.exit(1);
}

console.log('JARVIS project verification passed.');
console.log(`Checked ${required.length} required files and ${new Set(referencedHandlers).size} route handlers.`);
