import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { env } from '../config/env.js';
import { readStore } from '../utils/store.js';
import { listFiles } from './file.service.js';
import { createReminder } from './reminder.service.js';

const outputDir = path.resolve('storage/outputs');

async function ensureOutputs(){ await fs.mkdir(outputDir, { recursive: true }); }

function safeName(value='output') {
  return String(value).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0,120) || 'output';
}

function launch(command, args=[]) {
  const child = spawn(command, args, { detached: true, stdio: 'ignore', windowsHide: true });
  child.unref();
  return true;
}

function openWebsite(url) {
  const value = String(url || '').trim();
  if (!/^https?:\/\//i.test(value)) throw Object.assign(new Error('Only http:// and https:// websites are allowed.'), { status: 400 });
  if (process.platform === 'win32') launch('cmd.exe', ['/c', 'start', '', value]);
  else if (process.platform === 'darwin') launch('open', [value]);
  else launch('xdg-open', [value]);
  return { message: `Opened ${value}` };
}

function openVSCode(folder) {
  const target = folder ? String(folder) : process.cwd();
  try {
    if (process.platform === 'win32') launch('cmd.exe', ['/c', 'code', target]);
    else launch('code', [target]);
    return { message: `Requested VS Code to open ${target}` };
  } catch {
    throw Object.assign(new Error('VS Code command was not found. Install VS Code and enable the `code` command.'), { status: 400 });
  }
}

async function createDocument(userId, params={}) {
  await ensureOutputs();
  const filename = `JARVIS_Document_${Date.now()}.md`;
  const title = String(params.title || 'JARVIS Generated Document');
  const content = String(params.content || '# JARVIS Document\n\nThis document was created by the JARVIS local document worker.\n');
  const file = path.join(outputDir, filename);
  await fs.writeFile(file, `# ${title}\n\n${content}\n`, 'utf8');
  return { message: `Created document ${filename}`, file: filename, path: file, userId };
}

async function draftEmail(params={}) {
  await ensureOutputs();
  const filename = `JARVIS_Email_Draft_${Date.now()}.txt`;
  const content = [
    `To: ${params.to || ''}`,
    `Subject: ${params.subject || 'JARVIS Draft'}`,
    '',
    String(params.body || 'Please add your message body here.'),
  ].join('\n');
  await fs.writeFile(path.join(outputDir, filename), content, 'utf8');
  return { message: `Created email draft ${filename}`, file: filename };
}

async function createExcelCsv(params={}) {
  await ensureOutputs();
  const filename = `JARVIS_Excel_${Date.now()}.csv`;
  const rows = Array.isArray(params.rows) && params.rows.length ? params.rows : [{ Item:'Example', Status:'Ready', Source:'JARVIS' }];
  const columns = Object.keys(rows[0]);
  const esc = (v) => `"${String(v ?? '').replace(/"/g,'""')}"`;
  const csv = [columns.map(esc).join(','), ...rows.map((r)=>columns.map((c)=>esc(r[c])).join(','))].join('\r\n');
  await fs.writeFile(path.join(outputDir, filename), csv, 'utf8');
  return { message: `Created Excel-compatible CSV ${filename}`, file: filename, path: path.join(outputDir, filename) };
}

async function generateReport() {
  await ensureOutputs();
  const db = await readStore();
  const filename = `JARVIS_Report_${Date.now()}.md`;
  const report = [
    '# JARVIS Activity Report',
    '',
    `Generated: ${new Date().toISOString()}`,
    '',
    `Users: ${db.users.length}`,
    `Tasks: ${db.tasks.length}`,
    `Conversations: ${db.conversations.length}`,
    `Memories: ${db.memories.length}`,
    `Reminders: ${db.reminders.length}`,
    '',
    '## Recent Tasks',
    ...(db.tasks.slice(0,10).map((t)=>`- ${t.title} | ${t.worker} | ${t.status} | ${t.progress}%`)),
  ].join('\n');
  await fs.writeFile(path.join(outputDir, filename), report, 'utf8');
  return { message: `Generated report ${filename}`, file: filename, path: path.join(outputDir, filename) };
}

export async function executeAction({ userId='demo', action, params={}, io }={}) {
  switch (action) {
    case 'open_website': return openWebsite(params.url);
    case 'open_vscode': return openVSCode(params.folder);
    case 'create_document': return createDocument(userId, params);
    case 'write_email': return draftEmail(params);
    case 'create_excel': return createExcelCsv(params);
    case 'generate_report': return generateReport();
    case 'analyze_files': return { message: 'File analysis completed.', files: await listFiles() };
    case 'take_screenshot':
      if (process.platform === 'win32') { launch('cmd.exe', ['/c', 'start', '', 'snippingtool']); return { message: 'Opened Windows Snipping Tool.' }; }
      return { message: 'Screenshot launcher is only wired for Windows in this local worker.' };
    case 'set_reminder': return { message: 'Reminder created.', reminder: await createReminder(userId, params) };
    default: throw Object.assign(new Error(`Unknown action: ${action}`), { status: 400 });
  }
}

export function inferActionFromText(text='') {
  const t = text.toLowerCase().trim();
  if (/^\s*(open|launch)\s+(vs code|visual studio code|vscode)/.test(t)) return { action: 'open_vscode', params: {} };
  const website = t.match(/^\s*(open|go to|visit)\s+(https?:\/\/\S+|www\.\S+)/i);
  if (website) return { action: 'open_website', params: { url: website[2].startsWith('www.') ? `https://${website[2]}` : website[2] } };
  if (/screenshot/.test(t)) return { action: 'take_screenshot', params: {} };
  if (/create (a )?document|make (a )?document/.test(t)) return { action: 'create_document', params: {} };
  if (/write (an )?email|draft (an )?email/.test(t)) return { action: 'write_email', params: {} };
  if (/create (an )?excel|make (an )?excel|spreadsheet/.test(t)) return { action: 'create_excel', params: {} };
  if (/generate (a )?report|create (a )?report/.test(t)) return { action: 'generate_report', params: {} };
  if (/analy[sz]e files|check my files|list my files/.test(t)) return { action: 'analyze_files', params: {} };
  return null;
}
