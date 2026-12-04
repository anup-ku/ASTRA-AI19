import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { socket, connectSocket } from '../lib/socket';
import StatusCards from '../components/StatusCards';
import JarvisOrb from '../components/JarvisOrb';
import QuickActions from '../components/QuickActions';
import SystemMonitor from '../components/SystemMonitor';
import TaskPanel from '../components/TaskPanel';
import Conversation from '../components/Conversation';
import AgentCenter from '../components/AgentCenter';
import CommandBar from '../components/CommandBar';
import TopBar from '../components/TopBar';

export default function Dashboard(props) {
  const [system, setSystem] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [agents, setAgents] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [messages, setMessages] = useState([{ id: 'welcome', role: 'assistant', content: "Hello Anup! I'm online and ready to assist you.", time: 'now' }]);
  const [state, setState] = useState('idle');
  const [web, setWeb] = useState(true);
  const [sending, setSending] = useState(false);
  const loadingRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      try {
        const rs = await Promise.allSettled([api('/system'), api('/tasks'), api('/workers'), api('/reminders')]);
        if (!mounted) return;
        if (rs[0].status === 'fulfilled') setSystem(rs[0].value);
        if (rs[1].status === 'fulfilled') setTasks(rs[1].value?.data || []);
        if (rs[2].status === 'fulfilled') setAgents(rs[2].value?.data || []);
        if (rs[3].status === 'fulfilled') setReminders(rs[3].value?.data || []);
      } finally {
        loadingRef.current = false;
      }
    };
    load();
    const timer = setInterval(load, 30000);
    try { connectSocket(); } catch {}
    const onTask = (t) => setTasks((c) => [t, ...c.filter((x) => x.id !== t.id)]);
    const onSearch = (e) => send(e.detail, { useWeb: web });
    const onVoice = (e) => send(e.detail.text, { useWeb: web, fromVoice: true });
    const onAuthExpired = () => { window.location.href = '/login'; };
    socket.on('task:update', onTask);
    window.addEventListener('jarvis:search', onSearch);
    window.addEventListener('jarvis:voice-command', onVoice);
    window.addEventListener('jarvis:auth-expired', onAuthExpired);
    return () => {
      mounted = false;
      clearInterval(timer);
      socket.off('task:update', onTask);
      window.removeEventListener('jarvis:search', onSearch);
      window.removeEventListener('jarvis:voice-command', onVoice);
      window.removeEventListener('jarvis:auth-expired', onAuthExpired);
    };
  }, [web]);

  async function send(content, opt = {}) {
    if (sending) return;
    const clean = String(content || '').trim();
    if (!clean) return;
    setMessages((c) => [...c, { id: crypto.randomUUID(), role: 'user', content: clean, time: 'now' }]);
    setState('thinking');
    setSending(true);
    try {
      const r = await api('/chat', { method: 'POST', body: JSON.stringify({ message: clean, history: messages.slice(-10), useWeb: opt.useWeb ?? web }) });
      setMessages((c) => [...c, { id: crypto.randomUUID(), role: 'assistant', content: r.text, time: 'now', sources: r.sources, webUsed: r.webUsed }]);
      if (opt.fromVoice || props.autoSpeak) window.dispatchEvent(new CustomEvent('jarvis:speak', { detail: r.text }));
    } catch (e) {
      setMessages((c) => [...c, { id: crypto.randomUUID(), role: 'assistant', content: `Error: ${e.message}`, time: 'now' }]);
    } finally {
      setSending(false);
      setState('idle');
    }
  }

  async function action(label) {
    try {
      const map = {
        'Open Website': ['open_website', { url: 'https://www.google.com' }],
        'Open VS Code': ['open_vscode', {}],
        'Create Document': ['create_document', {}],
        'Write Email': ['write_email', {}],
        'Analyze Files': ['analyze_files', {}],
        'Search Web': ['search_web', {}],
        'Create Excel': ['create_excel', {}],
        'Generate Report': ['generate_report', {}],
      };
      const [act, params] = map[label] || [];
      if (act === 'search_web') { await send('Search the web for current information.', { useWeb: true }); return; }
      const r = await api('/actions', { method: 'POST', body: JSON.stringify({ action: act, params }) });
      setMessages((c) => [...c, { id: crypto.randomUUID(), role: 'assistant', content: r.data?.message || 'Action completed.', time: 'now' }]);
    } catch (e) {
      setMessages((c) => [...c, { id: crypto.randomUUID(), role: 'assistant', content: `Action error: ${e.message}`, time: 'now' }]);
    }
  }

  return <div className="page"><TopBar onSearch={(q) => send(q, { useWeb: web })} /><StatusCards system={system} activeAgent={tasks[0]?.worker} /><div className="hero-grid"><QuickActions onTask={action} /><JarvisOrb state={props.voiceListening ? 'listening' : state} onVoice={props.onVoice} /><SystemMonitor system={system} /></div><div className="lower-grid"><Conversation messages={messages} onClear={() => setMessages([])} /><div className="right-stack"><TaskPanel tasks={tasks} /><AgentCenter agents={agents} /><div className="panel"><div className="panel-head"><b>UPCOMING REMINDERS</b><span>{reminders.filter((r) => !r.done).length}</span></div>{reminders.slice(0, 4).map((r) => <div className="task-row" key={r.id}><div className="task-main"><b>{r.title}</b><small>{new Date(r.whenAt).toLocaleString()}</small></div></div>)}</div></div></div><CommandBar {...props} onSend={send} webEnabled={web} onToggleWeb={setWeb} disabled={sending} /></div>;
}
