import Link from 'next/link';

export default function Footer() {
  return <footer className="border-t border-[#e0e8df] px-5 py-8 text-sm text-[#596b60] md:px-8 lg:px-10">
    <div className="app-content flex flex-wrap items-center justify-between gap-5">
      <div><p className="font-extrabold tracking-tight text-[#26342b]">MyFitLifeHub</p><p className="mt-1 text-xs">Fitness, made simple.</p></div>
      <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2"><Link href="/digital-products" className="hover:text-[#315940]">Free downloads</Link><Link href="/account" className="hover:text-[#315940]">My data</Link><Link href="/privacy" className="hover:text-[#315940]">Privacy</Link><Link href="/terms" className="hover:text-[#315940]">Terms</Link></nav>
      <p className="text-xs">© 2026 MyFitLifeHub</p>
    </div>
  </footer>;
}
