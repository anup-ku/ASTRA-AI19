import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import { readStore, updateStore } from '../utils/store.js';

export async function saveConversationMessage({ userId, role, content, sources = [], webUsed = false, provider = 'unknown', model = null }) {
  const record={id:crypto.randomUUID(),userId,role,content:String(content||''),sources:Array.isArray(sources)?sources.slice(0,10):[],webUsed:Boolean(webUsed),provider,model,createdAt:new Date().toISOString()};
  await updateStore((db)=>({...db,conversations:[record,...db.conversations].slice(0,5000)}));
  return record;
}

export async function listConversations(userId){
  const db=await readStore();
  return db.conversations.filter((item)=>item.userId===userId).sort((a,b)=>new Date(a.createdAt)-new Date(b.createdAt));
}

function csvEscape(value){ const text=value==null?'':String(value); return `"${text.replace(/"/g,'""')}"`; }
export function toCsv(rows,columns){ const header=columns.map(csvEscape).join(','); const lines=rows.map((row)=>columns.map((c)=>csvEscape(row[c])).join(',')); return [header,...lines].join('\r\n'); }

export async function exportData(userId){
  const db=await readStore();
  const safeUsers=db.users.filter((u)=>u.id===userId).map(({passwordHash,...safe})=>safe);
  return { exportedAt:new Date().toISOString(), user:safeUsers[0]||null,
    memories:db.memories.filter((m)=>m.userId===userId), tasks:db.tasks.filter((t)=>t.userId===userId),
    conversations:db.conversations.filter((c)=>c.userId===userId), reminders:db.reminders.filter((r)=>r.userId===userId),
    settings:db.settings.filter((s)=>s.userId===userId).map((s)=>s.data), integrations:db.integrations.filter((i)=>i.userId===userId).map(({userId:_,...rest})=>rest),
    audit:db.audit.filter((a)=>a.userId===userId) };
}

export async function exportUploadManifest(){
  try{ const {env}=await import('../config/env.js'); const entries=await fs.readdir(env.uploadDir,{withFileTypes:true}); return entries.filter((e)=>e.isFile()).map((e)=>({name:e.name})); }catch{return[];}
}
