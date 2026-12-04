import crypto from 'node:crypto';
import { readStore, updateStore } from '../utils/store.js';
export async function listMemories(userId='demo') { return (await readStore()).memories.filter(m=>m.userId===userId); }
export async function addMemory(userId, content, category='general') { const m={id:crypto.randomUUID(),userId,content,category,createdAt:new Date().toISOString()}; await updateStore(db=>({...db,memories:[m,...db.memories]})); return m; }
export async function deleteMemory(userId,id){ await updateStore(db=>({...db,memories:db.memories.filter(m=>!(m.userId===userId&&m.id===id))})); }
