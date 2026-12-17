'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { DEMO_USERS } from '@/lib/client';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
// Demo registration: citizens only (role is fixed in code; admins come from DEMO_USERS).
export default function Register() {
  const router = useRouter();
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' }), [err, setErr] = useState('');
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  function submit() {
    const reg = JSON.parse(localStorage.getItem('sz_users') || '[]') as typeof DEMO_USERS;
    if (f.name.trim().length < 2) return setErr('Enter your name.');
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr('Enter a valid email address.');
    if (f.password.length < 8) return setErr('Password must be at least 8 characters.');
    if (f.password !== f.confirm) return setErr('Passwords do not match.');
    if ([...DEMO_USERS, ...reg].some((u) => u.email === f.email)) return setErr('That email is already registered.');
    const u = { id: 'u-' + Date.now(), name: f.name.trim(), email: f.email, password: f.password, role: 'citizen' as const };
    localStorage.setItem('sz_users', JSON.stringify([...reg, u]));
    localStorage.setItem('sz_user', JSON.stringify({ id: u.id, name: u.name, email: u.email, role: u.role }));
    router.push('/citizen');
  }
  return (<main className="auth-page"><section className="auth-card"><div className="auth-topline"><Link className="brand-lockup auth-brand" href="/"><span className="brand-mark"><ShieldCheck size={19} /></span><span>SafeZone</span></Link></div><p className="eyebrow">Join your community</p><h1>Create a citizen account</h1>
    <p className="auth-notice">Demo only: this account stays in your browser. Passwords are not protected and should not be reused.</p>
    <div className="card space-y-3">{(['name', 'email', 'password', 'confirm'] as const).map((k) => <label key={k} className="block text-sm capitalize">{k === 'confirm' ? 'Confirm password' : k}<input className="inp mt-1" type={k === 'name' ? 'text' : k === 'email' ? 'email' : 'password'} value={f[k]} onChange={set(k)} /></label>)}
      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}<button className="btn w-full" onClick={submit}>Create citizen account</button></div><p className="auth-footer">Already registered? <Link href="/login">Sign in</Link></p></section></main>);
}
