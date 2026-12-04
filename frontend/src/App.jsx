import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Sidebar from './components/Sidebar';
import ErrorBoundary from './components/ErrorBoundary';
import Dashboard from './pages/Dashboard';
import ChatPage from './pages/ChatPage';
import VoicePage from './pages/VoicePage';
import AgentsPage from './pages/AgentsPage';
import TasksPage from './pages/TasksPage';
import FilesPage from './pages/FilesPage';
import MemoryPage from './pages/MemoryPage';
import CalendarPage from './pages/CalendarPage';
import IntegrationsPage from './pages/IntegrationsPage';
import SettingsPage from './pages/SettingsPage';
import DataExport from './pages/DataExport';
import { api, clearToken, getToken, setToken } from './lib/api';

function useVoice(){
  const [listening,setListening]=useState(false); const [speaking,setSpeaking]=useState(false); const [language,setLanguage]=useState('en-IN');
  const [autoSpeak,setAutoSpeak]=useState(true); const recognitionRef=useRef(null);
  const supported=useMemo(()=>typeof window!=='undefined'&&Boolean(window.SpeechRecognition||window.webkitSpeechRecognition),[]);
  const pickVoice=useCallback((lang)=>{if(!('speechSynthesis' in window))return null;const voices=window.speechSynthesis.getVoices?.()||[];const n=String(lang).toLowerCase();return voices.find(v=>v.lang?.toLowerCase()===n)||voices.find(v=>v.lang?.toLowerCase().startsWith(n.split('-')[0]))||voices.find(v=>v.lang?.toLowerCase().startsWith('en'))||voices[0]||null;},[]);
  const speak=useCallback((text,options={})=>{if(!text||!('speechSynthesis'in window))return;const clean=String(text).replace(/https?:\/\/\S+/g,'').replace(/[`*_#>]/g,'').replace(/\[([^\]]+)\]\([^\)]+\)/g,'$1').replace(/\s+/g,' ').trim();if(!clean)return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(clean);u.lang=options.language||language;u.rate=0.95;u.pitch=1;u.volume=1;const v=pickVoice(u.lang);if(v)u.voice=v;u.onstart=()=>setSpeaking(true);u.onend=()=>setSpeaking(false);u.onerror=()=>setSpeaking(false);window.speechSynthesis.speak(u);},[language,pickVoice]);
  const stopSpeaking=useCallback(()=>{window.speechSynthesis?.cancel();setSpeaking(false);},[]);
  const start=useCallback(()=>{if(!supported){window.alert('Use Chrome/Edge and allow microphone access.');return;}if(listening){recognitionRef.current?.stop();return;}stopSpeaking();const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;const recognition=new Recognition();recognitionRef.current=recognition;recognition.lang=language;recognition.interimResults=false;recognition.continuous=false;recognition.maxAlternatives=1;recognition.onstart=()=>setListening(true);recognition.onend=()=>setListening(false);recognition.onerror=(e)=>{setListening(false);console.warn('Speech recognition:',e?.error);};recognition.onresult=(e)=>{const transcript=e?.results?.[0]?.[0]?.transcript?.trim();if(transcript)window.dispatchEvent(new CustomEvent('jarvis:voice-command',{detail:{text:transcript,language,fromVoice:true}}));};try{recognition.start();}catch{setListening(false);}},[language,listening,stopSpeaking,supported]);
  useEffect(()=>()=>{recognitionRef.current?.stop();window.speechSynthesis?.cancel();},[]);
  return {listening,speaking,language,setLanguage,autoSpeak,setAutoSpeak,supported,start,speak,stopSpeaking};
}

export default function App(){
  const [page,setPage]=useState('dashboard');
  const [user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem('jarvis_user')||'null')}catch{return null}});
  const voice=useVoice();
  useEffect(()=>{const fn=(e)=>voice.speak(e.detail);window.addEventListener('jarvis:speak',fn);return()=>window.removeEventListener('jarvis:speak',fn);},[voice.speak]);
  const logout=()=>{clearToken();localStorage.removeItem('jarvis_user');setUser(null);setPage('dashboard');};
  if(!user||!getToken()) return <Login onDone={(u)=>setUser(u)}/>;
  const common={onVoice:voice.start,voiceListening:voice.listening,voiceSpeaking:voice.speaking,voiceSupported:voice.supported,voiceLanguage:voice.language,onLanguageChange:voice.setLanguage,autoSpeak:voice.autoSpeak,onToggleAutoSpeak:voice.setAutoSpeak};
  let content=<Dashboard {...common}/>;
  if(page==='chat')content=<ChatPage {...common}/>;
  else if(page==='voice')content=<VoicePage {...common}/>;
  else if(page==='agents')content=<AgentsPage/>;
  else if(page==='tasks')content=<TasksPage/>;
  else if(page==='files')content=<FilesPage/>;
  else if(page==='memory')content=<MemoryPage/>;
  else if(page==='calendar')content=<CalendarPage/>;
  else if(page==='integrations')content=<IntegrationsPage/>;
  else if(page==='settings')content=<SettingsPage/>;
  else if(page==='export')content=<DataExport/>;
  return <ErrorBoundary><div className="app-shell"><Sidebar page={page} setPage={setPage} user={user} onLogout={logout}/><main className="content">{content}</main>{(voice.listening||voice.speaking)&&<div className="toast show">{voice.listening?'🎙 Listening… speak now':'🔊 JARVIS speaking…'}</div>}</div></ErrorBoundary>;
}

function Login({onDone}){const[mode,setMode]=useState('login');const[name,setName]=useState('');const[email,setEmail]=useState('');const[password,setPassword]=useState('');const[error,setError]=useState('');const[loading,setLoading]=useState(false);
  const submit=async(e)=>{e.preventDefault();setError('');setLoading(true);try{const endpoint=mode==='login'?'/auth/login':'/auth/register';const body=mode==='login'?{email:email.trim(),password}:{name:name.trim(),email:email.trim(),password};const result=await api(endpoint,{method:'POST',body:JSON.stringify(body)});if(!result?.token||!result?.user)throw new Error('Invalid authentication response.');setToken(result.token);localStorage.setItem('jarvis_user',JSON.stringify(result.user));onDone(result.user);}catch(err){setError(err.message||'Authentication failed.')}finally{setLoading(false)}};
  return <div className="auth"><form className="auth-card" onSubmit={submit}><div className="brand big"><div className="brand-orb">⚡</div><div><b>JARVIS</b><span>AI ASSISTANT</span></div></div><h2>{mode==='login'?'Welcome back':'Create your JARVIS account'}</h2><p>{mode==='login'?'Sign in to your local JARVIS workspace.':'Create a local account for this JARVIS workspace.'}</p>{mode==='register'&&<input value={name} onChange={e=>setName(e.target.value)} placeholder="Name" required/>}<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" required/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password (6+ characters)" minLength={6} required/><button className="primary full" disabled={loading}>{loading?'Connecting…':mode==='login'?'Login':'Register'}</button>{error&&<div className="error">{error}</div>}<button className="link" type="button" onClick={()=>setMode(mode==='login'?'register':'login')}>{mode==='login'?'Create account':'Back to login'}</button></form></div>;
}
