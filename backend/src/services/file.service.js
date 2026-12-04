import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';

const root = () => path.resolve(env.uploadDir);

export async function listFiles(){
  await fs.mkdir(root(),{recursive:true});
  const names=await fs.readdir(root());
  const rows=[];
  for(const name of names){
    const absolute=path.join(root(),name);
    const s=await fs.stat(absolute);
    if(!s.isFile()) continue;
    rows.push({name,size:s.size,updatedAt:s.mtime.toISOString(),type:path.extname(name).toLowerCase()||'file'});
  }
  return rows.sort((a,b)=>new Date(b.updatedAt)-new Date(a.updatedAt));
}

export async function deleteFile(name){
  const target=path.basename(String(name||''));
  if(!target) throw Object.assign(new Error('File name is required.'),{status:400});
  await fs.unlink(path.join(root(),target));
}

export async function analyzeFile(name){
  const target=path.basename(String(name||''));
  const full=path.join(root(),target);
  const stat=await fs.stat(full);
  const ext=path.extname(target).toLowerCase();
  let preview=null;
  if(['.txt','.md','.csv','.json','.log'].includes(ext)) {
    preview=(await fs.readFile(full,'utf8')).slice(0,5000);
  }
  return { name:target,size:stat.size,type:ext||'file',preview,note:preview?'Text preview extracted.':'Binary/document analysis is available through the file worker; upload and ask JARVIS to analyze it.' };
}
