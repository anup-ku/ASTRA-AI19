import { FileText, Globe, Code2, Mail, FileSearch, Search, Table2, BarChart3, Plus } from 'lucide-react';

const actions = [
  ['Open Website', 'web', Globe],
  ['Open VS Code', 'coding', Code2],
  ['Create Document', 'document', FileText],
  ['Write Email', 'email', Mail],
  ['Analyze Files', 'file', FileSearch],
  ['Search Web', 'web', Search],
  ['Create Excel', 'excel', Table2],
  ['Generate Report', 'planner', BarChart3],
];

export default function QuickActions({ onTask }) {
  return (
    <div className="panel quick">
      <div className="panel-head"><b>QUICK ACTIONS</b></div>
      {actions.map(([label, worker, Icon]) => (
        <button
          className="action"
          key={label}
          type="button"
          onClick={() => onTask?.(label, worker)}
        >
          <Icon size={16} />
          {label}
        </button>
      ))}
      <button className="action add" type="button">
        <Plus size={16} />
        Add Custom Action
      </button>
    </div>
  );
}
