import PageHeader from '@/components/PageHeader';
import WorkoutGenerator from '@/components/WorkoutGenerator';

export const metadata = { title: 'Workout Planner' };

export default function Planner() {
  return <div className="mx-auto max-w-6xl px-6 py-10 md:px-10">
    <PageHeader eyebrow="Plan / Your routine" title="A plan that fits your life" description="Answer a few short questions about your goals and schedule. You can revisit these choices whenever you need to." />
    <WorkoutGenerator />
  </div>;
}
