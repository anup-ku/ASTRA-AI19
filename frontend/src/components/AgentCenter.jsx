import { Bot, Code2, File, Globe, Shield, Table2 } from 'lucide-react';

const icons = {
  supervisor: Shield,
  web: Globe,
  coding: Code2,
  file: File,
  excel: Table2,
  pdf: File,
};

export default function AgentCenter({ agents = [] }) {
  const safeAgents = Array.isArray(agents) ? agents : [];

  return (
    <div className="panel agent-center">
      <div className="panel-head"><b>AGENT CENTER</b><span>View all</span></div>
      {safeAgents.length === 0 ? (
        <div className="empty">Workers are loading…</div>
      ) : (
        <div className="agent-grid">
          {safeAgents.slice(0, 6).map((agent) => {
            const Icon = icons[agent?.id] || Bot;
            return (
              <div className="agent-card" key={agent?.id || agent?.name}>
                <Icon size={20} />
                <b>{String(agent?.name || 'Agent').replace(/ Agent$/i, '')}</b>
                <small className={agent?.id === 'file' ? 'working' : 'online'}>
                  {agent?.id === 'file' ? 'Working' : 'Online'}
                </small>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
