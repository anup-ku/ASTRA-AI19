import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config({ path: 'backend/.env' });
const key = String(process.env.GEMINI_API_KEY || '').trim();
const model = process.env.GEMINI_MODEL || 'gemini-3.7-flash';
if (!key) throw new Error('GEMINI_API_KEY is missing in backend/.env');

const ai = new GoogleGenAI({ apiKey: key });
try {
  const response = await ai.models.generateContent({
    model,
    contents: 'Reply with exactly: JARVIS GEMINI OK',
  });
  console.log(response.text || 'No text returned.');
} catch (error) {
  console.error('Gemini test failed:', error?.message || error);
  if (error?.status) console.error('HTTP status:', error.status);
  if (error?.code) console.error('Code:', error.code);
  process.exit(1);
}
