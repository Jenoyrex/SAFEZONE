'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { DEMO_USERS } from '@/lib/client';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [err, setErr] = useState('');
  function go(e: string, p: string) {
    if (!/^\S+@\S+\.\S+$/.test(e)) return setErr('Enter a valid email address.');
    if (!p) return setErr('Password is required.');
    const reg = JSON.parse(localStorage.getItem('sz_users') || '[]') as typeof DEMO_USERS;
    const u = [...DEMO_USERS, ...reg].find((x) => x.email === e && x.password === p);
    if (!u) return setErr('Invalid demo credentials.');
    localStorage.setItem('sz_user', JSON.stringify({ id: u.id, name: u.name, email: u.email, role: u.role }));
    router.push(u.role === 'admin' ? '/admin' : '/citizen');
  }
  return (
    <main className="auth-page"><section className="auth-card">
      <div className="auth-topline"><Link className="brand-lockup auth-brand" href="/"><span className="brand-mark"><ShieldCheck size={19} /></span><span>SafeZone</span></Link></div>
      <p className="eyebrow">Welcome back</p><h1>Sign in to SafeZone</h1>
      <p className="mb-4 text-sm text-amber-700">Demo authentication only — not secure, not for production.</p>
      <div className="card space-y-3">
        <label className="block text-sm">Email<input className="inp mt-1" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="block text-sm">Password<input type="password" className="inp mt-1" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
        {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
        <button className="btn w-full" onClick={() => go(email, pw)}>Sign in</button>
        <div className="flex gap-2">
          <button className="btn2 flex-1" onClick={() => go('citizen@safezone.demo', 'Citizen@123')}>Use Citizen Demo</button>
          <button className="btn2 flex-1" onClick={() => go('admin@safezone.demo', 'Admin@123')}>Use Admin Demo</button>
        </div>
      </div>
      <p className="auth-footer">New citizen? <Link href="/register">Create an account</Link></p>
    </section></main>
  );
}
