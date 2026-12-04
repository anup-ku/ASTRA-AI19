import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';

const routes = {
  agents: '/workers',
  tasks: '/tasks',
  files: '/files',
  memory: '/memories',
};

const titles = {
  chat: 'Chat',
  voice: 'Voice Center',
  agents: 'Agent Center',
  tasks: 'Tasks & Automation',
  files: 'File Intelligence',
  memory: 'Memory Center',
  calendar: 'Calendar',
  integrations: 'Integrations',
  settings: 'Settings',
};

export default function GenericPage({ type, onVoice }) {
  const [data, setData] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const title = titles[type] || type;

  useEffect(() => {
    let active = true;
    const endpoint = routes[type];

    if (!endpoint) {
      setData([]);
      return () => { active = false; };
    }

    api(endpoint)
      .then((result) => {
        if (active) setData(Array.isArray(result?.data) ? result.data : []);
      })
      .catch((err) => {
        if (active) setError(err?.message || 'Could not load this workspace.');
      });

    return () => { active = false; };
  }, [type]);

  const upload = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    setError('');

    try {
      const formData = new FormData();
      files.forEach((file) => formData.append('files', file));
      const result = await api('/files/upload', { method: 'POST', body: formData });
      setData((current) => [...(Array.isArray(result?.data) ? result.data : []), ...current]);
    } catch (err) {
      setError(err?.message || 'Upload failed.');
    } finally {
      event.target.value = '';
    }
  };

  const saveMemory = async () => {
    const content = text.trim();
    if (!content) return;

    setError('');

    try {
      const result = await api('/memories', {
        method: 'POST',
        body: JSON.stringify({ content, category: 'general' }),
      });
      if (result?.data) setData((current) => [result.data, ...current]);
      setText('');
    } catch (err) {
      setError(err?.message || 'Could not save memory.');
    }
  };

  const removeMemory = async (id) => {
    try {
      await api(`/memories/${id}`, { method: 'DELETE' });
      setData((current) => current.filter((item) => item.id !== id));
    } catch (err) {
      setError(err?.message || 'Could not delete memory.');
    }
  };

  return (
    <div className="page">
      <div className="page-title">
        <div><h1>{title}</h1><p>JARVIS workspace</p></div>
        <button className="secondary" type="button" onClick={onVoice}>Open Voice</button>
      </div>

      <div className="panel large">
        <div className="panel-head">
          <b>{title.toUpperCase()}</b>
          {type === 'files' && (
            <>
              <input ref={inputRef} type="file" multiple hidden onChange={upload} />
              <button className="secondary" type="button" onClick={() => inputRef.current?.click()}>
                Upload files
              </button>
            </>
          )}
        </div>

        {error && <div className="error">{error}</div>}

        {type === 'memory' ? (
          <div className="memory-box">
            <div className="create-row">
              <input
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Store a non-sensitive memory..."
              />
              <button className="primary" type="button" onClick={saveMemory}>Save</button>
            </div>

            {data.length === 0 ? (
              <div className="empty">No memories saved yet.</div>
            ) : (
              data.map((memory) => (
                <div className="list-row" key={memory.id}>
                  <span>{memory.content}</span>
                  <button className="danger" type="button" onClick={() => removeMemory(memory.id)}>Delete</button>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="list">
            {data.length ? data.map((item, index) => (
              <div className="list-row" key={item.id || item.name || item.title || index}>
                <div>
                  <b>{item.name || item.title || item.content || 'Item'}</b>
                  <small>{item.description || item.status || item.worker || item.category || ''}</small>
                </div>
                <span>
                  {item.progress !== undefined ? `${item.progress}%` : ''}
                  {item.size ? `${Math.round(item.size / 1024)} KB` : ''}
                </span>
              </div>
            )) : (
              <div className="empty">No data yet. Use the dashboard actions to create activity.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
