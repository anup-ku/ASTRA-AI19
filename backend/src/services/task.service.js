import crypto from 'node:crypto';
import { readStore, updateStore } from '../utils/store.js';
import { runWorker } from '../workers/registry.js';

export async function listTasks(userId) {
  const rows = (await readStore()).tasks.filter((t)=>!userId || t.userId===userId);
  return rows.sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
}

export async function createTask(input, io, userId='demo') {
  const task = {
    id:crypto.randomUUID(), userId, title:input.title || 'JARVIS task', worker:input.worker || 'planner',
    action:input.action || null, params:input.params || {}, status:'queued', progress:0,
    createdAt:new Date().toISOString(),
  };
  await updateStore(db=>({...db,tasks:[task,...db.tasks]}));
  io?.emit('task:update', task);
  runWorker(task, io).catch((error)=>console.error('Worker error:',error));
  return task;
}

export async function cancelTask(userId, id) {
  let result = null;
  await updateStore((db)=>{
    const task = db.tasks.find((t)=>t.id===id && t.userId===userId);
    if (!task) return db;
    result = { ...task, status:'cancelled', updatedAt:new Date().toISOString() };
    return { ...db, tasks:db.tasks.map((t)=>t.id===id?result:t) };
  });
  return result;
}
