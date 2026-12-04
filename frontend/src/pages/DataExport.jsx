import { Download, FileJson, FileSpreadsheet, MessageSquare, Database, CalendarDays } from 'lucide-react';

const API = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000').replace(/\/$/, '');
const token = () => localStorage.getItem('jarvis_token');

function download(url) {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noreferrer';
  link.setAttribute('download', '');
  // Authenticated download through fetch -> Blob.
  fetch(url, { headers: { Authorization: `Bearer ${token()}` } })
    .then(async (r) => {
      if (!r.ok) throw new Error((await r.text()) || `Download failed (${r.status})`);
      const blob = await r.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = (url.includes('/json') ? 'jarvis-export.json' : url.includes('dataset=tasks') ? 'jarvis-tasks.csv' : url.includes('dataset=memories') ? 'jarvis-memories.csv' : 'jarvis-conversations.csv');
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);
    })
    .catch((e) => window.alert(e.message));
}

export default function DataExport() {
  return (
    <div className="page">
      <div className="page-title">
        <div><h1>Data Export</h1><p>Download the information stored by your local JARVIS account.</p></div>
      </div>

      <div className="hero-grid export-grid">
        <div className="panel export-card"><div className="export-icon"><Database size={22}/></div><h3>Complete JSON</h3><p>Profile, memories, tasks, conversations and audit records. Password hashes are never exported.</p><button className="primary" onClick={() => download(`${API}/api/export/json`)}><Download size={16}/> Download JSON</button></div>
        <div className="panel export-card"><div className="export-icon"><MessageSquare size={22}/></div><h3>Conversations CSV</h3><p>Export your JARVIS chat and voice-command history in spreadsheet-friendly format.</p><button className="secondary" onClick={() => download(`${API}/api/export/csv?dataset=conversations`)}><FileSpreadsheet size={16}/> Download CSV</button></div>
        <div className="panel export-card"><div className="export-icon"><FileJson size={22}/></div><h3>Tasks CSV</h3><p>Export task title, worker, status, progress and timestamps.</p><button className="secondary" onClick={() => download(`${API}/api/export/csv?dataset=tasks`)}><FileSpreadsheet size={16}/> Download CSV</button></div>
        <div className="panel export-card"><div className="export-icon"><FileSpreadsheet size={22}/></div><h3>Memory CSV</h3><p>Export saved non-sensitive memories for backup or analysis.</p><button className="secondary" onClick={() => download(`${API}/api/export/csv?dataset=memories`)}><FileSpreadsheet size={16}/> Download CSV</button></div>
        <div className="panel export-card"><div className="export-icon"><CalendarDays size={22}/></div><h3>Reminders CSV</h3><p>Export your local JARVIS reminders and scheduled notes.</p><button className="secondary" onClick={() => download(`${API}/api/export/csv?dataset=reminders`)}><FileSpreadsheet size={16}/> Download CSV</button></div>
      </div>
    </div>
  );
}
