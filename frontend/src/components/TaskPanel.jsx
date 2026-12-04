import { MoreVertical, CheckCircle2, LoaderCircle } from 'lucide-react';

export default function TaskPanel({ tasks = [] }) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];

  return (
    <div className="panel">
      <div className="panel-head"><b>RUNNING TASKS</b><span>View all</span></div>

      {safeTasks.length === 0 ? (
        <div className="empty">No tasks running. Use a quick action to create one.</div>
      ) : (
        safeTasks.slice(0, 4).map((task) => {
          const progress = Math.max(0, Math.min(100, Number(task?.progress) || 0));
          const completed = task?.status === 'completed';

          return (
            <div className="task-row" key={task?.id || task?.title}>
              <div className="task-icon">
                {completed ? <CheckCircle2 size={16} /> : <LoaderCircle className="spin" size={16} />}
              </div>
              <div className="task-main">
                <div>
                  <b>{task?.title || 'JARVIS task'}</b>
                  <span>{progress}%</span>
                </div>
                <div className="progress"><i style={{ width: `${progress}%` }} /></div>
                <small>{task?.worker || 'supervisor'} · {task?.status || 'queued'}</small>
              </div>
              <MoreVertical size={16} />
            </div>
          );
        })
      )}
    </div>
  );
}
