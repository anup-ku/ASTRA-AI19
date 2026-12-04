import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import Conversation from '../components/Conversation';
import CommandBar from '../components/CommandBar';

export default function ChatPage(props){
  const [messages,setMessages]=useState([]); const [sending,setSending]=useState(false); const [web,setWeb]=useState(true);
  useEffect(()=>{api('/conversations').then(r=>{const rows=(r.data||[]).slice(-30);setMessages(rows.map(x=>({id:x.id,role:x.role,content:x.content,time:new Date(x.createdAt).toLocaleTimeString(),sources:x.sources,webUsed:x.webUsed})));}).catch(()=>{});},[]);
  useEffect(()=>{const fn=(e)=>send(e.detail.text,{useWeb:web,fromVoice:true});window.addEventListener('jarvis:voice-command',fn);return()=>window.removeEventListener('jarvis:voice-command',fn);},[web]);
  async function send(text,options={}){if(sending||!text)return;setSending(true);const clean=String(text).trim();setMessages(m=>[...m,{id:crypto.randomUUID(),role:'user',content:clean,time:'now'}]);try{const r=await api('/chat',{method:'POST',body:JSON.stringify({message:clean,history:messages.slice(-10),useWeb:options.useWeb??web})});setMessages(m=>[...m,{id:crypto.randomUUID(),role:'assistant',content:r.text,time:'now',sources:r.sources,webUsed:r.webUsed}]);if(props.autoSpeak||options.fromVoice)window.dispatchEvent(new CustomEvent('jarvis:speak',{detail:r.text}));}catch(e){setMessages(m=>[...m,{id:crypto.randomUUID(),role:'assistant',content:`Error: ${e.message}`,time:'now'}]);}finally{setSending(false);}}
  return <div className="page"><div className="page-title"><div><h1>Chat</h1><p>OpenAI reasoning + live web search + local workers</p></div></div><div className="panel large"><Conversation messages={messages} onClear={()=>setMessages([])}/><CommandBar {...props} onSend={send} onVoice={props.onVoice} webEnabled={web} onToggleWeb={setWeb} disabled={sending}/></div></div>;
}
