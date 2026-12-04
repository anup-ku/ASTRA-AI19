import { Activity, Bot, CalendarDays, Folder, Gauge, Brain, MessageSquare, Mic, Settings, ShieldCheck, Zap, LogOut, Download } from 'lucide-react';

const items = [
  ['Dashboard', 'dashboard', Gauge],
  ['Chat', 'chat', MessageSquare],
  ['Voice', 'voice', Mic],
  ['Agents', 'agents', Bot],
  ['Tasks', 'tasks', Activity],
  ['Files', 'files', Folder],
  ['Memory', 'memory', Brain],
  ['Calendar', 'calendar', CalendarDays],
  ['Integrations', 'integrations', Zap],
  ['Settings', 'settings', Settings],
  ['Data Export', 'export', Download],
];

export default function Sidebar({ page, setPage, user, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-orb"><Zap size={18} /></div>
        <div><b>JARVIS</b><span>AI ASSISTANT</span></div>
      </div>

      <nav>
        {items.map(([label, id, Icon]) => (
          <button
            key={id}
            type="button"
            className={page === id ? 'nav active' : 'nav'}
            onClick={() => setPage(id)}
          >
            <Icon size={18} />
            <span>{label}</span>
            {id === 'agents' && <em>9</em>}
          </button>
        ))}
      </nav>

      <div className="side-bottom">
        <div className="profile">
          <div className="avatar">{(user?.name || 'A').slice(0, 1).toUpperCase()}</div>
          <div><b>{user?.name || 'Anup'}</b><small>{user?.email || 'Local user'}</small></div>
          <ShieldCheck size={16} />
        </div>
        <div className="mini-card"><span>AI Network</span><b><i className="dot online" /> Online</b></div>
        <div className="mini-card"><span>Storage</span><b>Local secure</b></div>
        <button className="action logout" type="button" onClick={onLogout}><LogOut size={16} /> Logout</button>
      </div>
    </aside>
  );
}
