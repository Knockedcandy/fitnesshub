'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search, Settings2 } from 'lucide-react';

const names = { '/': 'Today', '/search': 'Learn', '/planner': 'Plan', '/results': 'Train', '/progress': 'Track', '/assistant': 'Improve', '/nutrition': 'Nutrition', '/account': 'My data' };

export default function AppTopbar() {
  const router = useRouter();
  const path = usePathname();
  const [query, setQuery] = useState('');
  function search(event) {
    event.preventDefault();
    router.push(query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : '/search');
  }
  return <div className="app-topbar">
    <div className="topbar-context"><span className="topbar-kicker">My workspace <span aria-hidden="true">/</span> {names[path] || 'Explore'}</span><strong>{names[path] || 'Explore'}</strong></div>
    <form role="search" onSubmit={search} className="app-search" aria-label="Search exercise library"><Search size={18} className="shrink-0" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search exercises and movements" aria-label="Search exercises" /><kbd className="hidden rounded-md border border-[#dce6da] px-1.5 py-0.5 text-[10px] text-[#596b60] sm:block">↵</kbd></form>
    <Link href="/account" aria-label="Manage my data" className="topbar-account"><Settings2 size={18} /><span className="hidden xl:inline">My data</span></Link>
  </div>;
}
