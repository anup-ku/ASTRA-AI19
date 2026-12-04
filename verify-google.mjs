import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const envFile = path.join(root, 'backend', '.env');
if (!fs.existsSync(envFile)) throw new Error(`Missing ${envFile}. Run setup-google.bat first.`);
const text = fs.readFileSync(envFile, 'utf8');
const get = (k) => (text.match(new RegExp(`^${k}=(.*)$`, 'm'))?.[1] || '').trim();
const provider = get('AI_PROVIDER');
const key = get('GEMINI_API_KEY');
const model = get('GEMINI_MODEL');
console.log({ provider, model, keyConfigured: Boolean(key), keyPrefix: key ? `${key.slice(0, 6)}...` : null });
if (!['gemini', 'auto'].includes(provider)) throw new Error('Set AI_PROVIDER=gemini or auto.');
if (!model) throw new Error('GEMINI_MODEL is missing.');
if (!key) throw new Error('GEMINI_API_KEY is empty. Run setup-google.bat.');
if (!key.startsWith('AIza') && !key.startsWith('AIza')) console.warn('Warning: the Gemini key does not start with the usual AIza prefix. Verify the key source.');
console.log('Google Gemini configuration check passed.');
