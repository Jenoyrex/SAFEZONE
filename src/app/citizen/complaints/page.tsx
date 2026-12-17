'use client';
import Shell from '@/components/Shell';
import ReportList from '@/components/ReportList';
export default function Complaints() {
  return <Shell role="citizen">{(u) => (<div><h1>My complaints</h1><p className="mb-4 text-sm text-slate-600">Every report you submitted, with its status history and admin notes.</p><ReportList userId={u.id} /></div>)}</Shell>;
}
