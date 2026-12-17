'use client';
import { useState } from 'react';
import Shell from './Shell';
import type { Role, User } from '@/lib/types';
function Form({ u }: { u: User }) {
  const [name, setName] = useState(u.name), [email, setEmail] = useState(u.email), [msg, setMsg] = useState('');
  function save() {
    if (name.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(email)) return setMsg('Enter a name and a valid email.');
    localStorage.setItem('sz_user', JSON.stringify({ ...u, name: name.trim(), email }));
    const reg = JSON.parse(localStorage.getItem('sz_users') || '[]') as User[];
    localStorage.setItem('sz_users', JSON.stringify(reg.map((x) => (x.id === u.id ? { ...x, name: name.trim(), email } : x))));
    setMsg('Profile saved (this browser only).');
  }
  return (<div className="max-w-md space-y-3"><h1 className="text-2xl font-bold">Profile</h1><p className="text-sm">Role: {u.role} · ID: {u.id}</p>
    <label className="block text-sm">Name<input className="inp mt-1" value={name} onChange={(e) => setName(e.target.value)} /></label>
    <label className="block text-sm">Email<input className="inp mt-1" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
    {msg && <p role="status" className="text-sm">{msg}</p>}<button className="btn" onClick={save}>Save changes</button>
    <p className="text-xs text-slate-500">Demo authentication only; changes are stored in localStorage until real auth is integrated.</p></div>);
}
export default function Profile({ role }: { role: Role }) { return <Shell role={role}>{(u) => <Form u={u} />}</Shell>; }
