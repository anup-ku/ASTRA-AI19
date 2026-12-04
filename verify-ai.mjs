import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const envFile = path.join(root, 'backend', '.env');
if (!fs.existsSync(envFile)) throw new Error(`Missing ${envFile}. Run setup-google.bat or setup-openai.bat first.`);
const text = fs.readFileSync(envFile, 'utf8');
const get = (k) => (text.match(new RegExp(`^${k}=(.*)$`, 'm'))?.[1] || '').trim();
const provider = get('AI_PROVIDER') || 'auto';
const geminiKey = get('GEMINI_API_KEY');
const geminiModel = get('GEMINI_MODEL') || 'gemini-3.7-flash';
const openaiKey = get('OPENAI_API_KEY');
const openaiModel = get('OPENAI_MODEL') || get('AI_MODEL') || 'gpt-5.6-luna';

console.log({
  provider,
  geminiKeyConfigured: Boolean(geminiKey),
  geminiModel,
  openaiKeyConfigured: Boolean(openaiKey),
  openaiModel,
});

if (!['gemini', 'openai', 'auto', 'mock'].includes(provider)) throw new Error(`Unsupported AI_PROVIDER: ${provider}`);
if (provider === 'gemini' && !geminiKey) console.warn('GEMINI_API_KEY is empty. Run setup-google.bat before real AI requests.');
if (provider === 'openai' && !openaiKey) console.warn('OPENAI_API_KEY is empty. Run setup-openai.bat before real AI requests.');
if (provider === 'auto' && !geminiKey && !openaiKey) console.warn('AI_PROVIDER=auto but no provider key is configured yet. Run setup-google.bat or setup-openai.bat.');
console.log('AI configuration file check passed.');
