import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const files = [
  'frontend/src/main.jsx',
  'frontend/src/App.jsx',
  'frontend/src/pages/Dashboard.jsx',
  'frontend/src/components/StatusCards.jsx',
  'frontend/src/components/Conversation.jsx',
  'frontend/src/components/JarvisOrb.jsx',
  'frontend/vite.config.js',
];
for (const rel of files) {
  if (!fs.existsSync(path.join(root, rel))) {
    throw new Error(`Missing UI file: ${rel}`);
  }
}
const status = fs.readFileSync(path.join(root, 'frontend/src/components/StatusCards.jsx'), 'utf8');
const importLine = status.split(/\r?\n/).find((line) => line.trim().startsWith('import ')) || '';
if (/from ['\"]lucide-react['\"]/.test(importLine) && /\bRobot\b/.test(importLine)) {
  throw new Error('Invalid Lucide icon import in StatusCards.jsx. Use Bot.');
}
if (!/\bBot\b/.test(importLine)) throw new Error('Expected Lucide Bot icon import is missing from StatusCards.jsx.');
console.log('JARVIS UI verification passed.');
console.log('Lucide icon: Bot');
console.log('Frontend files present and ready for Vite.');
