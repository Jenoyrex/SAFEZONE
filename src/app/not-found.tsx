import Link from 'next/link';
export default function NotFound() { return <div className="p-10"><h1 className="text-2xl font-bold">Page not found</h1><Link className="text-amber-800 underline" href="/">Back to home</Link></div>; }
