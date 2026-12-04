import { useEffect, useState } from 'react';
import { api } from '../lib/api';

export default function SettingsPage(){
  const [s,setS]=useState({});
  const [status,setStatus]=useState(null);
  const [provider,setProvider]=useState('gemini');
  const [geminiKey,setGeminiKey]=useState('');
  const [openaiKey,setOpenaiKey]=useState('');
  const [aiModel,setAiModel]=useState('');
  const [aiStatus,setAiStatus]=useState(null);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');

  useEffect(()=>{
    Promise.all([api('/settings'),api('/stats'),api('/settings/ai-config')])
      .then(([settings,stats,ai])=>{
        const data=settings?.data||{};
        setS(data);
        setStatus(stats?.data||null);
        setProvider(data?.ai?.provider||ai?.data?.provider||'gemini');
        setAiModel(data?.ai?.model||ai?.data?.model||'');
        setAiStatus(ai?.data||null);
      })
      .catch(e=>setNotice(e.message));
  },[]);

  async function save(patch){
    const next={...s,...patch};
    const result=await api('/settings',{method:'PUT',body:JSON.stringify(next)});
    setS(result.data||next);
    return result.data||next;
  }

  async function saveAI(){
    setBusy(true);setNotice('');
    try{
      const patch={aiProvider:provider,aiModel:aiModel.trim()};
      if(geminiKey.trim())patch.geminiApiKey=geminiKey.trim();
      if(openaiKey.trim())patch.openaiApiKey=openaiKey.trim();
      const result=await save(patch);
      setAiStatus(result?.ai||null);
      setGeminiKey('');setOpenaiKey('');
      setNotice('AI settings saved. The key is stored locally in your JARVIS backend.');
    }catch(e){setNotice(`Save failed: ${e.message}`);}
    finally{setBusy(false);}
  }

  async function testAI(){
    setBusy(true);setNotice('Testing provider connection…');
    try{
      const result=await api('/settings/ai-config/test',{method:'POST',body:JSON.stringify({provider})});
      setNotice(`${result.provider} connection successful${result.model?` · ${result.model}`:''}.`);
      const refreshed=await api('/settings/ai-config');setAiStatus(refreshed.data);
    }catch(e){setNotice(`Connection test failed: ${e.message}`);}
    finally{setBusy(false);}
  }

  async function clearKey(target){
    setBusy(true);setNotice('');
    try{
      const result=await api(`/settings/ai-config/key/${target}`,{method:'DELETE'});
      setAiStatus(result.data?.ai||null);
      setNotice(`${target==='gemini'?'Google Gemini':'OpenAI'} key removed from local JARVIS storage.`);
    }catch(e){setNotice(e.message);}
    finally{setBusy(false);}
  }

  const configured=provider==='gemini'?aiStatus?.geminiKeyConfigured:aiStatus?.openaiKeyConfigured;
  const preview=provider==='gemini'?aiStatus?.geminiKeyPreview:aiStatus?.openaiKeyPreview;
  const placeholder=provider==='gemini'?'Paste Google Gemini API key (AIza...)':'Paste OpenAI API key (sk-...)';
  const modelPlaceholder=provider==='gemini'?'Model: gemini-3.7-flash':'Model: gpt-5.6-luna';

  return <div className="page">
    <div className="page-title"><div><h1>Settings</h1><p>JARVIS behavior, AI, voice and safety settings.</p></div></div>
    <div className="panel large">
      <div className="list-row"><div><b>Voice replies</b><small>Speak AI responses automatically.</small></div><button className={s.voiceReply!==false?'primary':'secondary'} onClick={()=>save({voiceReply:s.voiceReply===false})}>{s.voiceReply!==false?'Enabled':'Disabled'}</button></div>
      <div className="list-row"><div><b>Web search</b><small>Allow current information lookups.</small></div><button className={s.webSearch!==false?'primary':'secondary'} onClick={()=>save({webSearch:s.webSearch===false})}>{s.webSearch!==false?'Enabled':'Disabled'}</button></div>
      <div className="list-row"><div><b>Confirm system actions</b><small>Show confirmation for computer/system actions.</small></div><button className={s.confirmSystemActions!==false?'primary':'secondary'} onClick={()=>save({confirmSystemActions:s.confirmSystemActions===false})}>{s.confirmSystemActions!==false?'Enabled':'Disabled'}</button></div>

      <div className="panel" style={{marginTop:12}}>
        <div className="panel-head"><b>AI CONNECTION</b><span>{aiStatus?.provider||provider}</span></div>
        <p style={{color:'#718ba2',fontSize:12,marginTop:0}}>Paste your Google Gemini or OpenAI key here. It is stored locally by the backend and the full secret is never shown back in the interface.</p>
        <div className="create-row" style={{gridTemplateColumns:'180px 1fr'}}>
          <select value={provider} onChange={e=>setProvider(e.target.value)} className="voice-language">
            <option value="gemini">Google Gemini</option>
            <option value="openai">OpenAI</option>
          </select>
          <input value={aiModel} onChange={e=>setAiModel(e.target.value)} placeholder={modelPlaceholder} />
        </div>
        <div className="create-row" style={{gridTemplateColumns:'1fr auto'}}>
          <input type="password" value={provider==='gemini'?geminiKey:openaiKey} onChange={e=>provider==='gemini'?setGeminiKey(e.target.value):setOpenaiKey(e.target.value)} placeholder={placeholder} autoComplete="new-password" spellCheck="false" />
          <button className="primary" disabled={busy} onClick={saveAI}>{busy?'Saving…':'Save API Key'}</button>
        </div>
        <div className="list-row" style={{marginTop:8}}>
          <div><b>{provider==='gemini'?'Google Gemini':'OpenAI'} status</b><small>{preview||'Not configured'}</small></div>
          <div className="head-actions">
            <button className="secondary" disabled={busy||!configured} onClick={testAI}>Test Connection</button>
            <button className="danger" disabled={busy||!configured} onClick={()=>clearKey(provider)}>Remove Key</button>
          </div>
        </div>
        <small style={{display:'block',marginTop:10,color:'#667f95'}}>For local use, the key is saved in the backend data store. Do not publish the JARVIS storage file to GitHub.</small>
        {notice&&<div className={/failed|error/i.test(notice)?'error':'list-row'} style={{marginTop:10}}>{notice}</div>}
      </div>

      {status&&<div className="panel" style={{marginTop:12}}><b>Workspace stats</b><p>Messages {status.messages} · Tasks {status.tasks} · Memories {status.memories} · Reminders {status.reminders} · Files {status.files}</p></div>}
    </div>
  </div>
}
