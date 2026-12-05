import { useMemo, useState } from 'react';
import { ArrowUp, ChevronDown, ChevronRight, Code2, Eye, Globe, Layers3, LayoutTemplate, Menu, Monitor, MoreHorizontal, Plus, Sparkles, Smartphone, WandSparkles, X } from 'lucide-react';

type Site = { name: string; prompt: string; kind: string };
const starterSites: Site[] = [
  { name: 'Northstar Studio', prompt: 'A creative agency landing page', kind: 'Agency' },
  { name: 'Bloom & Co.', prompt: 'A boutique flower shop website', kind: 'Shop' },
  { name: 'Summit Fitness', prompt: 'A fitness studio website', kind: 'Fitness' },
];

function makeSite(prompt: string): Site {
  const lower = prompt.toLowerCase();
  const kind = lower.includes('restaurant') || lower.includes('food') ? 'Restaurant'
    : lower.includes('shop') || lower.includes('store') || lower.includes('product') ? 'Shop'
    : lower.includes('portfolio') || lower.includes('agency') ? 'Portfolio'
    : lower.includes('fitness') || lower.includes('gym') ? 'Fitness' : 'Business';
  const name = prompt.trim().split(/\s+/).slice(0, 3).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') || 'My New Website';
  return { name, prompt, kind };
}

export default function App() {
  const [sites, setSites] = useState<Site[]>(starterSites);
  const [active, setActive] = useState(0);
  const [prompt, setPrompt] = useState('');
  const [view, setView] = useState<'desktop'|'mobile'|'code'>('desktop');
  const [tab, setTab] = useState<'preview'|'edit'>('preview');
  const [menuOpen, setMenuOpen] = useState(false);
  const current = sites[active] || starterSites[0];
  const copy = useMemo(() => {
    const p = current.prompt.toLowerCase();
    if (p.includes('restaurant') || p.includes('food')) return {eyebrow:'FRESH FLAVORS. GOOD COMPANY.',headline:'A little taste of\nsomething special.',sub:'Seasonal ingredients, thoughtfully prepared. Find your new favorite at our table.',cta:'Explore our menu',accent:'#d97745',bg:'#fff4e9',tag:'A neighborhood favorite' };
    if (p.includes('shop') || p.includes('store') || p.includes('product')) return {eyebrow:'THE EVERYDAY, ELEVATED',headline:'Find your next\nfavorite thing.',sub:'Thoughtful essentials, made to fit your life. Discover pieces you’ll love for years.',cta:'Shop the collection',accent:'#8a6be8',bg:'#f4f0ff',tag:'Curated just for you'};
    if (p.includes('fitness') || p.includes('gym')) return {eyebrow:'STRONGER STARTS HERE',headline:'Your goals.\nYour pace.',sub:'A welcoming space, expert coaches, and a community that keeps you moving forward.',cta:'Start your journey',accent:'#4c8c75',bg:'#edf7f0',tag:'Move with purpose'};
    return {eyebrow:'MAKE SOMETHING REMARKABLE',headline:'Ideas become\nbeautiful realities.',sub:'We bring thoughtful design and bold ideas together to help your business make its mark.',cta:'Let’s get started',accent:'#6258e8',bg:'#f0efff',tag:'Design-led. Future-ready.'};
  }, [current]);
  function generate() {
    if (!prompt.trim()) return;
    const next = makeSite(prompt);
    setSites(prev => [next, ...prev]);
    setActive(0);
    setPrompt('');
    setTab('preview');
  }
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Sparkles size={18}/></div><div><strong>INCHX</strong><span>AI WEBSITE BUILDER</span></div><button className="icon-button side-menu" aria-label="Menu"><Menu size={18}/></button></div>
      <button className="new-project" onClick={() => {setPrompt('');setMenuOpen(true)}}><Plus size={17}/> New project <span>⌘ K</span></button>
      <div className="side-label">WORKSPACE</div>
      <button className="nav-item active"><Layers3 size={17}/> My websites <span className="count">{sites.length}</span></button>
      <button className="nav-item"><LayoutTemplate size={17}/> Templates</button>
      <div className="side-label projects-label">YOUR PROJECTS <button aria-label="Add project" onClick={()=>setMenuOpen(true)}><Plus size={14}/></button></div>
      <div className="project-list">{sites.map((site,i)=><button className={'project-item '+(active===i?'selected':'')} key={site.name+i} onClick={()=>{setActive(i);setTab('preview')}}><span className="project-dot" style={{background:['#7b70ed','#db986a','#63a58a'][i%3]}}/><span>{site.name}</span><MoreHorizontal size={15} className="project-more"/></button>)}</div>
      <div className="sidebar-bottom"><div className="plan-card"><div className="plan-icon"><WandSparkles size={16}/></div><div><strong>Free workspace</strong><p>Build without limits.</p></div><ChevronRight size={16}/></div><div className="profile"><div className="avatar">IX</div><div><strong>INCHX Intelligences</strong><span>Personal workspace</span></div><MoreHorizontal size={18}/></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="breadcrumbs"><span>My websites</span><ChevronRight size={14}/><strong>{current.name}</strong><ChevronDown size={14}/></div><div className="top-actions"><div className="status"><span/> All changes saved</div><button className="share-button" onClick={()=>setMenuOpen(true)}><Globe size={15}/> Publish <ChevronDown size={14}/></button><button className="avatar-small">IX</button></div></header>
      <section className="workspace">
        <div className="welcome-row"><div><div className="tiny-overline">YOUR CREATIVE CANVAS</div><h1>Bring your idea to life<span>.</span></h1><p>Describe your website. Let AI do the heavy lifting.</p></div><div className="magic-badge"><Sparkles size={16}/> AI-powered creation</div></div>
        <div className="prompt-card"><div className="prompt-top"><Sparkles size={18}/><span>What would you like to build today?</span><span className="prompt-hint">Be as descriptive as you like</span></div><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();generate()}}} placeholder="e.g. Create a modern website for a Zimbabwean construction company with a bold hero, services, project gallery and contact form..." rows={3}/><div className="prompt-bottom"><div className="prompt-tools"><button onClick={()=>setPrompt('Create a premium landing page for a Zimbabwean construction company, with project portfolio, services, testimonials and contact details.')}><Plus size={14}/> Add details</button><span className="divider-v"/><button onClick={()=>setPrompt('Create a sleek and modern business website with a clean layout, responsive design, compelling headline and clear call to action.')}><WandSparkles size={14}/> Surprise me</button></div><button className="generate-button" onClick={generate} disabled={!prompt.trim()}><Sparkles size={15}/> Generate website <ArrowUp size={16}/></button></div></div>
        <div className="section-heading"><div><h2>Your websites</h2><p>Pick up where you left off.</p></div><button className="view-all" onClick={()=>setMenuOpen(true)}>View all <ChevronRight size={15}/></button></div>
        <div className="site-grid">{sites.slice(0,3).map((site,i)=><button className={'site-card '+(active===i?'card-active':'')} key={site.name+i} onClick={()=>{setActive(i);setTab('preview')}}><div className="site-thumb" style={{background:[ '#f0efff','#fff2e8','#eaf5ef'][i%3]}}><div className="thumb-browser"><div className="browser-dots"><i/><i/><i/></div><div className="thumb-content"><div className="thumb-line short" style={{background:['#7770d9','#d38d62','#5d9a7e'][i%3]}}/><div className="thumb-title">{site.name}</div><div className="thumb-line"/><div className="thumb-line small"/></div></div><span className="thumb-tag">{site.kind}</span></div><div className="site-meta"><div><strong>{site.name}</strong><span>Edited just now</span></div><MoreHorizontal size={17}/></div></button>)}</div>
        <div className="bottom-note"><Sparkles size={14}/> <span>Good ideas deserve great websites.</span><span className="note-line"/></div>
      </section>
      <section className="preview-panel"><div className="preview-toolbar"><div className="preview-tabs"><button className={tab==='preview'?'selected':''} onClick={()=>setTab('preview')}><Eye size={15}/> Preview</button><button className={tab==='edit'?'selected':''} onClick={()=>setTab('edit')}><WandSparkles size={15}/> AI Edit</button></div><div className="device-tools"><button className={view==='desktop'?'selected':''} onClick={()=>setView('desktop')} aria-label="Desktop preview"><Monitor size={16}/></button><button className={view==='mobile'?'selected':''} onClick={()=>setView('mobile')} aria-label="Mobile preview"><Smartphone size={16}/></button><button className={view==='code'?'selected':''} onClick={()=>setView('code')} aria-label="Code view"><Code2 size={16}/></button><span className="toolbar-separator"/><button aria-label="More options" onClick={()=>setMenuOpen(true)}><MoreHorizontal size={17}/></button></div></div>
        <div className="preview-canvas"><div className={'website-preview '+(view==='mobile'?'mobile-preview':'')} style={{background:copy.bg}}>{view==='code'?<pre className="code-preview">{'<main>\n  <h1>'+copy.headline.replace('\n',' ')+'</h1>\n  <p>'+copy.sub+'</p>\n  <button>'+copy.cta+'</button>\n</main>'}</pre>:<><nav className="demo-nav"><div className="demo-logo"><span style={{background:copy.accent}}/> {current.name}</div><div className="demo-links"><span>About</span><span>Services</span><span>Work</span><span>Contact</span></div><button style={{background:copy.accent}}>{copy.cta}</button></nav><div className="demo-hero"><div className="demo-copy"><div className="demo-eyebrow" style={{color:copy.accent}}><span style={{background:copy.accent}}/> {copy.eyebrow}</div><h1>{copy.headline}</h1><p>{copy.sub}</p><button style={{background:copy.accent}}>{copy.cta} <ArrowUp size={15}/></button><div className="demo-caption">{copy.tag}</div></div><div className="demo-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-core" style={{background:copy.accent}}><Sparkles size={54}/></div><div className="art-float float-one">✦</div><div className="art-float float-two">✧</div><div className="art-float float-three">✦</div></div></div><div className="demo-footer"><span>© {new Date().getFullYear()} {current.name}</span><span>Thoughtfully made with INCHX AI</span></div></>}</div></div>
        <div className="preview-footer"><span><span className="live-dot"/> Interactive preview</span><span>Responsive design <span className="footer-sep">·</span> Generated by INCHX AI</span></div>
      </section>
    </main>
    {menuOpen&&<div className="modal-backdrop" onClick={()=>setMenuOpen(false)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setMenuOpen(false)}><X size={18}/></button><div className="modal-icon"><Sparkles size={22}/></div><h2>Start a new website</h2><p>Tell INCHX what you have in mind. Your idea becomes the starting point for a new design.</p><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Describe your website idea..." rows={4}/><button className="generate-button modal-generate" onClick={()=>{generate();setMenuOpen(false)}} disabled={!prompt.trim()}><Sparkles size={15}/> Generate website <ArrowUp size={16}/></button><span className="modal-footnote">Free workspace · No subscription required</span></div></div>}
  </div>;
}