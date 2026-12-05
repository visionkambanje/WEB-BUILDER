import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';

type Props = { onSessionChange: (session: Session | null) => void };

export default function AccountPanel({ onSessionChange }: Props) {
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      onSessionChange(data.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      onSessionChange(nextSession);
    });
    return () => listener.subscription.unsubscribe();
  }, [onSessionChange]);

  async function submit() {
    setBusy(true); setNotice('');
    try {
      const result = mode === 'signup'
        ? await supabase.auth.signUp({ email: email.trim(), password })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (result.error) throw result.error;
      if (mode === 'signup' && !result.data.session) {
        setNotice('Registration submitted. Check your email to confirm, then sign in.');
      } else {
        setNotice(mode === 'signup' ? 'Account created and signed in.' : 'Signed in successfully.');
      }
    } catch (e: any) {
      setNotice(e.message || 'Authentication failed.');
    } finally { setBusy(false); }
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    setNotice(error?.message || 'Signed out.');
  }

  return <div style={{minWidth:260,maxWidth:340,padding:16,border:'1px solid #343449',borderRadius:12,background:'#171725',color:'#f5f4ff'}}>
    {session ? <>
      <div style={{fontSize:11,letterSpacing:1.2,color:'#aaa8c4',marginBottom:8}}>SIGNED IN</div>
      <b style={{display:'block',overflowWrap:'anywhere',marginBottom:12}}>{session.user.email}</b>
      <button className="connect-btn" onClick={signOut}>Sign out</button>
    </> : <>
      <div style={{fontSize:11,letterSpacing:1.2,color:'#aaa8c4',marginBottom:8}}>CLOUD ACCOUNT</div>
      <h3 style={{margin:'0 0 12px'}}>{mode === 'signup' ? 'Create account' : 'Welcome back'}</h3>
      <label style={{display:'block',fontSize:10,letterSpacing:1.2,marginBottom:5}}>EMAIL</label>
      <input style={{width:'100%',boxSizing:'border-box',marginBottom:10}} type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/>
      <label style={{display:'block',fontSize:10,letterSpacing:1.2,marginBottom:5}}>PASSWORD</label>
      <input style={{width:'100%',boxSizing:'border-box',marginBottom:12}} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters"/>
      <button className="connect-btn" disabled={busy || !email.trim() || password.length < 6} onClick={submit}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}</button>
      <button className="outline-btn" style={{marginTop:8,width:'100%'}} onClick={()=>{setMode(mode === 'signup' ? 'signin' : 'signup');setNotice('')}}>{mode === 'signup' ? 'Already registered? Sign in' : 'New here? Create account'}</button>
    </>}
    {notice && <p style={{fontSize:12,color:'#c7c5e2',margin:'12px 0 0',overflowWrap:'anywhere'}}>{notice}</p>}
  </div>;
}
