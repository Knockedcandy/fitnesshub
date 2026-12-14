'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, ChartNoAxesCombined, Check, ClipboardList, Dumbbell, Sparkles } from 'lucide-react';
import { getExerciseLoads, getWorkoutLogs, loadPlannerData } from '@/local/database';
import { useStorageState } from '@/local/StorageProvider';
import { todayISO } from '@/utils/localStore';
import { generatePlan, needsPhotoPlanRefresh } from '@/utils/workoutGenerator';
import TrackedLink from './TrackedLink';
import BrandLogo from './BrandLogo';
import { events } from '@/utils/analytics';

const weekDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const tools = [
  { icon: BookOpen, title: 'Explore movements', copy: 'Find clear steps and tutorials.', href: '/search', eyebrow: 'Learn' },
  { icon: ChartNoAxesCombined, title: 'See your progress', copy: 'Follow your strength and consistency.', href: '/progress', eyebrow: 'Track' },
  { icon: Sparkles, title: 'Get guidance', copy: 'Ask how to adjust your next step.', href: '/assistant', eyebrow: 'Improve' }
];

function thisWeekCount(logs) {
  const start = new Date();
  start.setHours(12, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const monday = todayISO(start);
  start.setDate(start.getDate() + 7);
  const nextMonday = todayISO(start);
  return logs.filter((entry) => entry.date >= monday && entry.date < nextMonday).length;
}

export default function Hero() {
  const { loading, error } = useStorageState();
  const [snapshot, setSnapshot] = useState(null);
  useEffect(() => {
    if (loading || error) return undefined;
    let active = true;
    Promise.all([loadPlannerData(), getWorkoutLogs(), getExerciseLoads()]).then(([planner, workouts, loads]) => {
      const plan = needsPhotoPlanRefresh(planner.plan)
        ? planner.profile ? generatePlan(planner.profile) : null
        : planner.plan;
      if (active) setSnapshot({ plan, workouts, loads });
    }, () => { if (active) setSnapshot({ plan: null, workouts: [], loads: [] }); });
    return () => { active = false; };
  }, [loading, error]);

  const plan = snapshot?.plan;
  const trainingDays = plan?.weekly?.filter((day) => day.isTrainingDay ?? day.split !== 'Rest') || [];
  const completedToday = snapshot?.workouts?.some((entry) => entry.date === todayISO()) || false;
  const nextSession = snapshot && Array.from({ length: 7 }, (_, offset) => weekDays[(new Date().getDay() + offset + (completedToday ? 1 : 0)) % 7])
    .map((name) => trainingDays.find((day) => day.day === name)).find(Boolean);
  const action = nextSession ? `/results?day=${encodeURIComponent(nextSession.day)}` : '/planner';
  const weeklyCompleted = snapshot ? thisWeekCount(snapshot.workouts) : 0;
  const dayName = snapshot ? weekDays[new Date().getDay()] : '';

  return <div className="home-shell app-content px-5 pt-8 pb-4 md:px-8 lg:px-10 lg:pt-10">
    <div className="home-intro">
      <div><p className="app-eyebrow">Your space today</p><h1>{plan ? 'Keep your momentum going.' : 'A stronger routine starts here.'}</h1></div>
      <p>{plan ? 'Your plan is ready whenever you are. Focus on the next session and celebrate the work you have already done.' : 'Build a routine that fits your schedule, learn the movements, and see your progress over time.'}</p>
    </div>

    <div className="home-overview">
      <section className="dashboard-feature" aria-label="Your next action">
        <div className="dashboard-feature-top"><span className="feature-kicker"><span className="feature-pulse" />{plan ? 'UP NEXT' : 'LET’S BEGIN'}</span><BrandLogo size={76} className="feature-logo" /></div>
        <div className="dashboard-feature-body">
          <p className="feature-day">{nextSession ? `${nextSession.day} · ${plan.splitName || 'Your program'}` : 'Your personal training space'}</p>
          <h2>{nextSession ? nextSession.split : 'Make a plan that works for you.'}</h2>
          <p>{nextSession ? `${nextSession.exercises?.length || 0} movements in your next session. Work through them one at a time and record what you lift.` : 'A few simple choices about your goals, equipment, and week are all you need to get started.'}</p>
          {nextSession && <div className="feature-moves">{nextSession.exercises?.slice(0, 3).map((item, index) => <span key={`${item.name}-${index}`}>{item.name}</span>)}</div>}
        </div>
        <div className="dashboard-feature-bottom"><TrackedLink href={action} eventName={events.homepageCta} eventData={{ section: 'dashboard' }} className="feature-cta">{plan ? 'Open next session' : 'Build my plan'} <ArrowRight size={18} /></TrackedLink><span>{plan ? 'Take it at your own pace' : 'About two minutes to set up'}</span></div>
      </section>
      <section className="dashboard-momentum" aria-label="Your progress snapshot">
        <div className="flex items-start justify-between gap-4"><div><p className="app-eyebrow">Your momentum</p><h2 className="mt-2 text-xl font-bold">{plan ? 'A week in motion' : 'Start where you are'}</h2></div><span className="momentum-icon"><ChartNoAxesCombined size={20} /></span></div>
        <p className="mt-3 text-sm leading-relaxed text-[#627468]">{plan ? 'Every completed session is a step forward. Your saved records appear here as you go.' : 'Your training history will build here as you follow your plan.'}</p>
        <div className="momentum-main"><strong>{snapshot ? weeklyCompleted : '—'}</strong><span>sessions completed<br />this week</span></div>
        {plan && <div className="momentum-progress"><div className="flex justify-between text-xs font-semibold"><span>This week</span><span>{weeklyCompleted} / {trainingDays.length} planned</span></div><div className="momentum-track"><span style={{ width: `${Math.min(100, trainingDays.length ? weeklyCompleted / trainingDays.length * 100 : 0)}%` }} /></div></div>}
        <div className="momentum-details"><div><b>{snapshot?.loads.length ?? '—'}</b><span>lift entries</span></div><div><b>{snapshot?.workouts.length ?? '—'}</b><span>all-time sessions</span></div></div>
        <Link href="/progress" className="momentum-link">Open progress <ArrowRight size={16} /></Link>
      </section>
    </div>

    <section className="home-week" aria-labelledby="home-week-heading">
      <div className="home-section-heading"><div><p className="app-eyebrow">Your rhythm</p><h2 id="home-week-heading">{plan ? 'This week at a glance' : 'An easy way to begin'}</h2></div><Link href={plan ? '/results' : '/planner'} className="home-section-link">{plan ? 'View full program' : 'Make a plan'} <ArrowRight size={17} /></Link></div>
      {plan ? <div className="week-grid">{plan.weekly.map((day) => {
        const training = day.isTrainingDay ?? day.split !== 'Rest';
        const today = day.day === dayName;
        const content = <><span className="week-day">{day.day.slice(0, 3)}{today && <span className="week-today">Today</span>}</span><span className="week-marker">{training ? <Dumbbell size={19} /> : <span className="week-rest-dot" />}</span><strong>{training ? day.split : 'Recover'}</strong><small>{training ? `${day.exercises?.length || 0} movements` : 'Rest day'}</small>{training && <ArrowRight className="week-arrow" size={16} />}</>;
        return training ? <Link key={day.day} href={`/results?day=${encodeURIComponent(day.day)}`} className={`week-tile ${today ? 'week-tile--today' : ''}`}>{content}</Link> : <div key={day.day} className={`week-tile week-tile--rest ${today ? 'week-tile--today' : ''}`}>{content}</div>;
      })}</div> : <div className="getting-started-grid">{[
        [ClipboardList, '01', 'Tell us your goal', 'Choose the days and equipment that fit your life.', '/planner'],
        [BookOpen, '02', 'Get familiar', 'Look up exercises and learn each movement.', '/search'],
        [Check, '03', 'Take the first step', 'Open a session and record what you did.', '/results']
      ].map(([Icon, number, title, copy, href]) => <Link key={number} href={href} className="getting-started-card"><span className="journey-icon"><Icon size={20} /></span><span className="getting-started-number">{number}</span><h3>{title}</h3><p>{copy}</p><ArrowRight size={17} className="mt-auto text-[#527d65]" /></Link>)}</div>}
    </section>

    <section className="home-explore" aria-labelledby="home-explore-heading"><div className="home-section-heading"><div><p className="app-eyebrow">Keep exploring</p><h2 id="home-explore-heading">Tools for your next step</h2></div></div><div className="home-tools">{tools.map(({ icon: Icon, eyebrow, title, copy, href }) => <Link href={href} key={title} className="home-tool"><span className="journey-icon"><Icon size={20} /></span><span><small>{eyebrow}</small><strong>{title}</strong><span>{copy}</span></span><ArrowRight size={17} className="ml-auto shrink-0 text-[#527d65]" /></Link>)}</div></section>
  </div>;
}
