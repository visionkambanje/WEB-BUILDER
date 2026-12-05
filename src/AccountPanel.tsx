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

  return <div className="betron-auth">
    <section className="betron-auth-form">
      <div className="betron-auth-mark"><span>B</span></div>
      <div className="betron-auth-eyebrow">BETRON WORKSPACE</div>
      {session ? <>
        <h2>Your workspace, ready.</h2>
        <p className="betron-auth-subtitle">You’re signed in and your projects can sync to the cloud.</p>
        <div className="betron-auth-email">{session.user.email}</div>
        <button className="betron-auth-primary" onClick={signOut}>Sign out</button>
      </> : <>
        <h2>{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h2>
        <p className="betron-auth-subtitle">{mode === 'signup' ? 'A little space to bring your ideas to life.' : 'Sign in to pick up where you left off.'}</p>
        <label className="betron-auth-label">EMAIL ADDRESS</label>
        <input className="betron-auth-input" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/>
        <label className="betron-auth-label">PASSWORD</label>
        <input className="betron-auth-input" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters"/>
        <button className="betron-auth-primary" disabled={busy || !email.trim() || password.length < 6} onClick={submit}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}</button>
        <button className="betron-auth-switch" onClick={()=>{setMode(mode === 'signup' ? 'signin' : 'signup');setNotice('')}}>{mode === 'signup' ? 'Already have an account? Sign in' : 'New to BETRON? Create account'}</button>
      </>}
      {notice && <p className="betron-auth-notice">{notice}</p>}
      <div className="betron-auth-foot">Made for ideas that deserve to exist.</div>
    </section>
    <aside className="betron-auth-art">
      <div className="betron-auth-orb"></div>
      <div className="betron-auth-art-copy"><span>YOUR NEXT IDEA</span><h3>Make something<br/><em>that feels like you.</em></h3><p>From a simple thought to a website you’re proud to share.</p></div>
      <div className="betron-auth-art-bottom">BETRON <span>·</span> YOUR CREATIVE WORKSPACE</div>
    </aside>
  </div>;

}
