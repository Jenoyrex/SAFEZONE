'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Role, User } from './types';
export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json' } });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || 'Request failed');
  return j as T;
}
export const DEMO_USERS: (User & { password: string })[] = [
  { id: 'u-cit', name: 'Asha Rao', email: 'citizen@safezone.demo', role: 'citizen', password: 'Citizen@123' },
  { id: 'u-adm', name: 'Admin Kumar', email: 'admin@safezone.demo', role: 'admin', password: 'Admin@123' },
];
// DEMO session only (localStorage) - not real authentication.
export function useUser(role: Role) {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  useEffect(() => {
    const raw = localStorage.getItem('sz_user');
    const u = raw ? (JSON.parse(raw) as User) : null;
    if (!u) router.replace('/login');
    else if (u.role !== role) router.replace(u.role === 'admin' ? '/admin' : '/citizen');
    else setUser(u);
  }, [role, router]);
  return user;
}
