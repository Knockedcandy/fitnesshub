import { Apple, UserRoundCheck } from 'lucide-react';
import FeatureCard from '@/components/FeatureCard';
import Hero from '@/components/Hero';
import StarterPlanDownload from '@/components/StarterPlanDownload';

export default function Home() {
  return <>
    <Hero />
    <section className="app-content px-5 py-10 md:px-8 lg:px-10">
      <div className="grid gap-4 lg:grid-cols-2">
        <FeatureCard icon={Apple} title="Everyday nutrition" text="Estimate a starting target and keep a simple food log alongside your training." />
        <FeatureCard icon={UserRoundCheck} title="Your space, your pace" text="Your plan and progress stay in this browser. Export a backup from My data whenever you like." />
      </div>
      <div className="mt-8"><StarterPlanDownload /></div>
    </section>
  </>;
}
