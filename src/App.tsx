import { useEffect, useState } from 'react';
import { ArrowUp, Code2, Eye, Globe, Layers3, Monitor, Smartphone, Sparkles, Wand2, Palette, Settings2, PanelLeftClose, PanelRightClose, Plus, KeyRound, Check, LoaderCircle, Download, ExternalLink, ChevronDown, MessageSquareText, Rocket, X } from 'lucide-react';

type Message = { role: 'user'|'assistant'; text: string };
const starter = 'Create a visually striking, premium website for a Zimbabwean creative technology agency. Use a cinematic dark navy background, electric blue and violet gradients, glassmorphism, oversized typography, a bold hero, services, work showcase, testimonials and a contact section.';

export default function App() {
  const [prompt,setPrompt]=useState('');
  const [html,setHtml]=useState('');
  const [code,setCode]=useState('');
  const [messages,setMessages]=useState<Message[]>([{role:'assistant',text:'Hey, creator. Tell me what you’re imagining — I’ll turn it into a real website. We can refine it together.'}]);
  const [apiKey,setApiKey]=useState(()=>localStorage.getItem('inchx_gemini_key')||'');
  const [model,setModel]=useState('gemini-2.5-flash');
  const [keyModal,setKeyModal]=useState(false);
  const [busy,setBusy]=useState(false);
  const [view,setView]=useState<'preview'|'code'>('preview');
  const [device,setDevice]=useState<'desktop'|'mobile'>('desktop');
  const [rightOpen,setRightOpen]=useState(true);
  const [leftOpen,setLeftOpen]=useState(true);
  const [accent,setAccent]=useState('#7167ff');
  const [projectName,setProjectName]=useState('Untitled masterpiece');
  const [error,setError]=useState('');
  useEffect(()=>{ if(!html){setHtml('');setCode('');}},[]);
  function saveKey(){localStorage.setItem('inchx_gemini_key',apiKey.trim());setApiKey(apiKey.trim());setKeyModal(false);}
  async function generate(userPrompt:string){
    if(!userPrompt.trim()||busy)return;
    if(!apiKey){setKeyModal(true);setError('Add your Gemini API key to start generating.');return;}
    setBusy(true);setError('');
    setMessages(m=>[...m,{role:'user',text:userPrompt}]);setPrompt('');
    try{
      const history=messages.slice(-8).map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:m.text}]}));
      const system='You are INCHX Studio, an expert award-winning web designer and frontend engineer. Generate a complete, polished, responsive standalone HTML document. Include all CSS in <style> and any needed vanilla JS in <script>. Use modern visual storytelling, strong visual hierarchy, rich gradients, original CSS art, beautiful typography, deliberate spacing, accessible contrast, mobile responsiveness and real detailed content. Do not make generic templates. No external libraries. Return only raw HTML, no markdown fences. User wants: '+userPrompt+' Brand accent color: '+accent+'. Prior chat context: '+messages.slice(-4).map(m=>m.role+': '+m.text).join('\n');
      const response=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent?key='+encodeURIComponent(apiKey),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[...history,{role:'user',parts:[{text:system}]}],generationConfig:{temperature:0.8,maxOutputTokens:8192}})});
      const data=await response.json();
      if(!response.ok)throw new Error(data?.error?.message||'Gemini request failed. Check the API key or selected model.');
      let result=data?.candidates?.[0]?.content?.parts?.map((p:any)=>p.text||'').join('')||'';
      result=result.replace(/^\s*```(?:html)?/i,'').replace(/```\s*$/,'').trim();
      if(!result.toLowerCase().includes('<html'))result='<!doctype html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+result+'</body></html>';
      setHtml(result);setCode(result);setProjectName(userPrompt.split(/[.!?]/)[0].slice(0,36)||'New website');
      setMessages(m=>[...m,{role:'assistant',text:'Your website is ready in the canvas. Tell me what to change — I can refine the design, copy, layout, or features.'}]);
    }catch(e:any){setError(e.message||'Something went wrong.');setMessages(m=>[...m,{role:'assistant',text:'I hit a snag while generating. Please check your API key and try again.'}]);}
    finally{setBusy(false);}
  }
  function download(){const blob=new Blob([view==='code'?code:html],{type:'text/html'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=(projectName.toLowerCase().replace(/[^a-z0-9]+/g,'-')||'website')+'.html';a.click();URL.revokeObjectURL(url);}
  return <div className="studio">
    <header className="topbar"><div className="brand"><div className="brand-symbol"><Sparkles size={19}/></div><div className="brand-words"><b>INCHX<span>®</span></b><small>WEBSITE STUDIO</small></div><span className="brand-divider"/><div className="project-title">{projectName}<span className="saved"><Check size={12}/> Local draft</span></div></div>
      <div className="topcenter"><span className="top-pill"><span className="live"/> AI STUDIO</span><span className="top-pipe"/><span className="top-muted">A new canvas awaits</span></div>
      <div className="top-actions"><button className="quiet-btn" onClick={()=>setKeyModal(true)} title="Gemini settings"><KeyRound size={15}/></button><button className="outline-btn" onClick={download}><Download size={15}/> Export</button><button className="publish-btn" onClick={()=>setError('Export your website HTML, then deploy it with your preferred hosting provider. Publishing integration is coming next.')}><Rocket size={15}/> Publish <ExternalLink size={12}/></button></div>
    </header>
    <div className="layout">
      {leftOpen&&<aside className="left-panel"><div className="panel-heading"><div className="heading-icon"><MessageSquareText size={15}/></div><span>CREATIVE ASSISTANT</span><button className="micro-btn" onClick={()=>setLeftOpen(false)}><PanelLeftClose size={15}/></button></div>
        <div className="chat-scroll"><div className="date-chip">YOUR CREATIVE SESSION</div>{messages.map((m,i)=><div className={'message '+m.role} key={i}><div className="message-avatar">{m.role==='assistant'?<Sparkles size={14}/>:<span>IX</span>}</div><div className="message-body"><div className="message-name">{m.role==='assistant'?'INCHX AI':'YOU'} <span>{m.role==='assistant'?'DESIGN PARTNER':'PROMPT'}</span></div><p>{m.text}</p></div></div>)}{busy&&<div className="message assistant"><div className="message-avatar"><Sparkles size={14}/></div><div className="message-body"><div className="message-name">INCHX AI <span>CREATING</span></div><p className="typing"><i/><i/><i/> Crafting your experience…</p></div></div>}</div>
        <div className="prompt-composer"><div className="composer-top"><Sparkles size={14}/><span>DESCRIBE YOUR VISION</span><span className="composer-free">AI POWERED</span></div><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();generate(prompt)}}} placeholder="Build a bold landing page for…"/><div className="composer-foot"><button className="suggest-btn" onClick={()=>setPrompt(starter)}><Wand2 size={13}/> Inspire me</button><button className="send-btn" disabled={!prompt.trim()||busy} onClick={()=>generate(prompt)}>{busy?<LoaderCircle size={16} className="spin"/>:<ArrowUp size={17}/>}</button></div></div>
        <div className="left-foot"><span className="secure-dot"/> Your prompts are sent to Gemini using your key <button onClick={()=>setKeyModal(true)}>Settings</button></div>
      </aside>}
      <main className="canvas-area"><div className="canvas-top"><div className="canvas-top-left"><button className="micro-btn" onClick={()=>setLeftOpen(!leftOpen)}><PanelLeftClose size={15}/></button><span className="canvas-label">CANVAS <b>/</b> LIVE PREVIEW</span><span className="canvas-state"><span/> {html?'LIVE':'READY'}</span></div><div className="canvas-controls"><div className="device-switch"><button className={device==='desktop'?'active':''} onClick={()=>setDevice('desktop')} title="Desktop"><Monitor size={15}/></button><button className={device==='mobile'?'active':''} onClick={()=>setDevice('mobile')} title="Mobile"><Smartphone size={15}/></button></div><div className="view-switch"><button className={view==='preview'?'active':''} onClick={()=>setView('preview')}><Eye size={14}/> Preview</button><button className={view==='code'?'active':''} onClick={()=>{setCode(html);setView('code')}}><Code2 size={14}/> Code</button></div><button className="micro-btn" onClick={download} title="Export HTML"><Download size={15}/></button></div></div>
        <div className="canvas-stage"><div className={'preview-frame '+(device==='mobile'?'mobile-frame':'')}>{view==='preview'?html?<iframe title="Generated website preview" sandbox="allow-scripts" srcDoc={html}/>:<div className="empty-canvas"><div className="empty-visual"><div className="empty-orbit orbit-a"/><div className="empty-orbit orbit-b"/><div className="empty-glow"/><div className="empty-core"><Sparkles size={30}/></div><div className="float-star star-a">✦</div><div className="float-star star-b">✧</div></div><div className="empty-kicker">YOUR NEXT BIG IDEA</div><h1>Make the web<br/><em>feel something.</em></h1><p>Your canvas is ready. Describe your vision to the AI and watch a real website take shape.</p><button onClick={()=>{setPrompt(starter);}}> <Sparkles size={15}/> Try a creative prompt</button><div className="empty-foot"><span/> POWERED BY INCHX INTELLIGENCES</div></div>:<textarea className="code-editor" value={code} onChange={e=>{setCode(e.target.value);setHtml(e.target.value)}} spellCheck={false}/>}</div></div>
        <div className="canvas-bottom"><span><span className="live-dot"/> {html?'Preview is running in isolated canvas':'Canvas standing by'}</span><span>HTML <b>•</b> Responsive <b>•</b> INCHX AI</span></div>
      </main>
      {rightOpen&&<aside className="right-panel"><div className="panel-heading"><div className="heading-icon purple"><Settings2 size={15}/></div><span>DESIGN INSPECTOR</span><button className="micro-btn" onClick={()=>setRightOpen(false)}><PanelRightClose size={15}/></button></div><div className="inspector-content"><div className="inspector-label">ART DIRECTION <span>01</span></div><div className="art-card"><div className="art-card-image"><div className="art-image-orbit"/><div className="art-image-orbit second"/><div className="art-image-core"><Sparkles size={24}/></div><div className="art-image-type">DESIGN<br/>WITHOUT<br/>LIMITS.</div></div><div className="art-card-info"><b>Midnight Bloom</b><span>Futuristic · Editorial · Bold</span></div></div>
          <div className="inspector-label">COLOR SIGNATURE <span>02</span></div><div className="color-panel"><div className="color-row"><div className="color-swatch" style={{background:accent}}/><div><b>Electric accent</b><small>{accent.toUpperCase()}</small></div><input type="color" value={accent} onChange={e=>setAccent(e.target.value)} aria-label="Accent color"/></div><div className="swatch-line">{['#7167ff','#00d4ff','#ff5fa2','#a3e635','#ff9f43','#f4f0ff'].map(c=><button key={c} className={accent===c?'picked':''} style={{background:c}} onClick={()=>setAccent(c)}/>)}</div></div>
          <div className="inspector-label">CANVAS DETAILS <span>03</span></div><div className="detail-list"><div><span><Monitor size={14}/> Layout</span><b>Responsive <ChevronDown size={13}/></b></div><div><span><Palette size={14}/> Style</span><b>AI Art Direction <ChevronDown size={13}/></b></div><div><span><Layers3 size={14}/> Framework</span><b>HTML + CSS</b></div></div>
          <div className="inspector-tip"><Sparkles size={15}/><p><b>Creative tip</b>Use descriptive prompts: mood, audience, visual style, sections and colors lead to more unique results.</p></div>
          <button className="key-setup" onClick={()=>setKeyModal(true)}><KeyRound size={14}/> Gemini API configuration <ChevronDown size={14}/></button>
        </div></aside>}
    </div>
    {error&&<div className="toast"><span>{error}</span><button onClick={()=>setError('')}><X size={14}/></button></div>}
    {keyModal&&<div className="modal-backdrop" onClick={()=>setKeyModal(false)}><div className="key-modal" onClick={e=>e.stopPropagation()}><button className="modal-x" onClick={()=>setKeyModal(false)}><X size={17}/></button><div className="key-icon"><KeyRound size={20}/></div><div className="modal-eyebrow">MODEL CONNECTION</div><h2>Connect your creative engine.</h2><p>Use a Gemini API key from Google AI Studio. The key is stored in this browser only and calls are made directly to Google's API.</p><label>GEMINI API KEY</label><input type="password" value={apiKey} onChange={e=>setApiKey(e.target.value)} placeholder="Paste your API key here"/><label>MODEL</label><select value={model} onChange={e=>setModel(e.target.value)}><option value="gemini-2.5-flash">Gemini 2.5 Flash</option><option value="gemini-2.0-flash">Gemini 2.0 Flash</option></select><div className="key-warning">Private-use prototype: browser storage is not a secure secret vault. Avoid using this on shared computers. Never commit your API key to GitHub.</div><button className="connect-btn" onClick={saveKey}><Check size={16}/> Save connection</button><a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer">Get a Gemini API key <ExternalLink size={12}/></a></div></div>}
  </div>;
}