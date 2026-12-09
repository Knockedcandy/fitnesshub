'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Apple, BookOpen, ChartNoAxesCombined, ClipboardList, Dumbbell, House, Menu, Settings2, Sparkles, X } from 'lucide-react';
import BrandLogo from './BrandLogo';

const journey = [
  ['/search', 'Learn', BookOpen],
  ['/planner', 'Plan', ClipboardList],
  ['/results', 'Train', Dumbbell],
  ['/progress', 'Track', ChartNoAxesCombined],
  ['/assistant', 'Improve', Sparkles]
];

export default function Sidebar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href) => path === href;
  const link = ([href, label, Icon]) => <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active(href) ? 'page' : undefined} className="app-nav-link">
    <Icon size={19} strokeWidth={1.8} /><span className="flex-1">{label}</span>
  </Link>;
  return <>
    <aside className="app-sidebar" aria-label="App sidebar">
      <div className="flex items-center justify-between gap-2">
        <Link href="/" onClick={() => setOpen(false)} className="sidebar-brand" aria-label="MyFitLifeHub home">
          <BrandLogo size={56} priority />
          <span className="min-w-0"><span className="block truncate text-[15px] font-extrabold tracking-tight">MyFitLifeHub</span><span className="block truncate text-[11px] text-[#677a69]">Fitness, made simple</span></span>
        </Link>
        <button type="button" aria-expanded={open} aria-controls="primary-navigation" aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen((value) => !value)} className="rounded-xl border border-[#dce6da] p-2 lg:hidden">{open ? <X size={20} /> : <Menu size={20} />}</button>
      </div>
      <div id="primary-navigation" className={`${open ? 'block' : 'hidden'} mt-5 lg:mt-9 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col`}>
        <nav aria-label="Primary navigation" className="grid gap-1">
          {link(['/', 'Today', House])}
          <p className="mt-6 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-[#718474]">Your journey</p>
          <div className="mt-2 grid gap-1">{journey.map(link)}</div>
        </nav>
        <div className="mt-6 border-t border-[#e2e9e1] pt-4 lg:mt-auto">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[.18em] text-[#718474]">Your space</p>
          {link(['/nutrition', 'Nutrition', Apple])}
          {link(['/account', 'My data', Settings2])}
          <p className="sidebar-note">Private to this browser <span aria-hidden="true">·</span> Back up your data anytime</p>
        </div>
      </div>
    </aside>
    <nav className="mobile-bottom-nav lg:hidden" aria-label="Journey shortcuts">
      {journey.map(([href, label, Icon]) => <Link key={href} href={href} aria-current={active(href) ? 'page' : undefined}><Icon size={19} strokeWidth={1.9} /><span>{label}</span></Link>)}
    </nav>
  </>;
}
