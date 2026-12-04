import { updateStore } from '../utils/store.js';
import { executeAction } from '../services/action.service.js';

const workers = [
  {id:'supervisor',name:'Supervisor Agent',description:'Routes commands to the right worker.',permissions:['read','plan']},
  {id:'web',name:'Web Agent',description:'Researches and summarizes current information.',permissions:['network','read']},
  {id:'coding',name:'Coding Agent',description:'Generates, reviews and explains code.',permissions:['read','write']},
  {id:'file',name:'File Agent',description:'Processes uploaded files and extracts safe metadata/text.',permissions:['file.read','file.write']},
  {id:'excel',name:'Excel Agent',description:'Creates Excel-compatible CSV reports.',permissions:['file.read','file.write']},
  {id:'pdf',name:'PDF Agent',description:'Handles PDF file workflows and metadata.',permissions:['file.read']},
  {id:'email',name:'Email Agent',description:'Creates local email drafts; live sending requires an external connector.',permissions:['draft']},
  {id:'productivity',name:'Productivity Agent',description:'Creates tasks and reminders.',permissions:['task.write']},
  {id:'system',name:'System Agent',description:'Performs safe local system actions and metrics.',permissions:['system.read','system.open']},
];

export function getWorkers(){ return workers.map((w)=>({ ...w, status:'online' })); }

const actionForWorker = {
  web: null, coding: null, file:'analyze_files', excel:'create_excel', pdf:'analyze_files', email:'write_email', productivity:'generate_report', system:null,
};

export async function runWorker(task, io) {
  const steps=[10,30,55,75,100];
  for (const progress of steps) {
    await new Promise(r=>setTimeout(r,250));
    const patch={...task,status:progress===100?'completed':'running',progress,updatedAt:new Date().toISOString()};
    await updateStore(db=>({...db,tasks:db.tasks.map(t=>t.id===task.id?patch:t)}));
    io?.emit('task:update',patch);
  }
  const action = task.action || actionForWorker[task.worker];
  if (action) {
    try {
      const result = await executeAction({ userId: task.userId, action, params: task.params || {}, io });
      const patch={...task,status:'completed',progress:100,result,updatedAt:new Date().toISOString()};
      await updateStore(db=>({...db,tasks:db.tasks.map(t=>t.id===task.id?patch:t)}));
      io?.emit('task:update',patch);
      return patch;
    } catch (error) {
      const patch={...task,status:'failed',progress:100,error:error.message,updatedAt:new Date().toISOString()};
      await updateStore(db=>({...db,tasks:db.tasks.map(t=>t.id===task.id?patch:t)}));
      io?.emit('task:update',patch);
      return patch;
    }
  }
  return true;
}
