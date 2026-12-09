'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, ChevronLeft, ChevronRight, Dumbbell, RotateCcw, Sparkles } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import WorkoutCard from '@/components/WorkoutCard';
import SessionFocus from '@/components/SessionFocus';
import GlassCard from '@/components/GlassCard';
import { generatePlan, searchReplacementExercises, replacePlanExercise, MUSCLE_GROUPS, WORKOUT_GENERATOR_VERSION } from '@/utils/workoutGenerator';
import { useStorageState } from '@/local/StorageProvider';
import { addWorkoutLog, getWorkoutLogs, loadPlannerData, saveWorkoutPlan } from '@/local/database';
import { todayISO } from '@/utils/localStore';

function hasProfile(profile) {
  return Boolean(profile && Object.keys(profile).some((key) => key !== 'updatedAt'));
}

export default function Results() {
  const { loading: storageLoading } = useStorageState();
  const [plan, setPlan] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [completedToday, setCompletedToday] = useState(false);
  const [savingWorkout, setSavingWorkout] = useState(false);
  const [activeWorkout, setActiveWorkout] = useState(0);
  const touchStartX = useRef(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [saved, logs] = await Promise.all([loadPlannerData(), getWorkoutLogs()]);
        let savedPlan = saved.plan;
        if (hasProfile(saved.profile) && (!savedPlan?.weekly || savedPlan.weekly.length !== 7 || !savedPlan.splitName || savedPlan.generatorVersion !== WORKOUT_GENERATOR_VERSION)) {
          savedPlan = generatePlan(saved.profile);
          await saveWorkoutPlan(savedPlan);
        }
        if (active) {
          setPlan(savedPlan);
          setProfile(hasProfile(saved.profile) ? saved.profile : null);
          const requestedDay = new URLSearchParams(window.location.search).get('day');
          const nextDays = savedPlan?.weekly?.filter((day) => day.isTrainingDay ?? day.split !== 'Rest') || [];
          const requestedIndex = nextDays.findIndex((day) => day.day === requestedDay);
          setActiveWorkout(requestedIndex >= 0 ? requestedIndex : Math.max(0, nextDays.findIndex((day) => day.day === new Date().toLocaleDateString('en-US', { weekday: 'long' }))));
          setCompletedToday(logs.some((row) => row.date === todayISO()));
        }
      } catch (error) {
        if (active) setStatus(error.message || 'Could not load your plan.');
      } finally { if (active) setLoading(false); }
    }
    if (!storageLoading) void load();
    return () => { active = false; };
  }, [storageLoading]);

  const trainingDays = plan?.weekly?.filter((day) => day.isTrainingDay ?? day.split !== 'Rest') || [];
  const currentWorkout = trainingDays[activeWorkout] || trainingDays[0];

  async function completeFocusedWorkout() {
    if (completedToday || savingWorkout || !currentWorkout) return;
    setSavingWorkout(true);
    setStatus('');
    try {
      const existing = await getWorkoutLogs();
      if (!existing.some((row) => row.date === todayISO())) {
        await addWorkoutLog({ date: todayISO(), completed: true, title: `${currentWorkout.split} completed`, split: currentWorkout.split });
      }
      setCompletedToday(true);
      setStatus('Workout logged. Nice work. You can see it in Track.');
    } catch (error) { setStatus(error.message || 'Could not log this workout.'); }
    finally { setSavingWorkout(false); }
  }

  function selectWorkout(index) {
    if (!trainingDays.length) return;
    const next = (index + trainingDays.length) % trainingDays.length;
    setActiveWorkout(next);
    const day = trainingDays[next]?.day;
    if (day) document.getElementById(`workout-${day}`)?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }

  function searchSwaps(dayIndex, exerciseIndex, query) {
    if (!profile) return [];
    return searchReplacementExercises(plan, profile, dayIndex, exerciseIndex, query);
  }

  async function swapExercise(dayIndex, exerciseIndex, name) {
    try {
      const updated = replacePlanExercise(plan, profile, dayIndex, exerciseIndex, name);
      await saveWorkoutPlan(updated);
      setPlan(updated);
      setStatus('Replacement saved on this device.');
    } catch (error) {
      setStatus(error.message || 'Could not save the replacement.');
      throw error;
    }
  }

  return <div className="app-content px-5 py-8 md:px-8 lg:px-10 lg:py-10">
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <p className="app-eyebrow">Train / Your program</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">Train with a clear plan</h1>
        <p className="mt-3 max-w-2xl text-slate-300">Focus on one movement at a time. Use the full week below to review and adjust your routine.</p>
      </div>
      {plan && <div className="flex flex-wrap gap-3"><Link href="/planner" className="btn-secondary">Adjust plan</Link><Link href="/progress" className="btn-primary">View progress</Link></div>}
    </div>

    {loading && <GlassCard className="mt-8"><p className="animate-pulse text-cyan-200">Loading your saved plan...</p></GlassCard>}
    {status && !loading && <div role="status" className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-300/30 bg-amber-300/10 p-4 text-sm text-amber-100"><AlertTriangle size={18} className="mt-0.5 shrink-0" />{status}</div>}
    {!loading && !plan && <GlassCard className="mt-8 max-w-2xl p-8">
      <Dumbbell className="text-cyan-300" size={34} />
      <h2 className="mt-5 text-3xl font-bold">Your first program starts here.</h2>
      <p className="mt-3 text-slate-300">Tell us your goal, equipment, and schedule. Your training week will appear here when you create a plan.</p>
      <Link href="/planner" className="btn-primary mt-6">Build my plan</Link>
    </GlassCard>}

    {plan && <>
      {currentWorkout && <SessionFocus key={currentWorkout.day} workout={currentWorkout} completed={completedToday} onComplete={completeFocusedWorkout} saving={savingWorkout} />}
      <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <p className="app-eyebrow">Your weekly split</p>
          <h2 className="mt-1 text-2xl font-bold">{plan.splitName || 'Weekly schedule'}</h2>
          <p className="mt-1 text-sm text-slate-400">{trainingDays.length} training days · {7 - trainingDays.length} recovery days{profile?.equipment ? ` · ${profile.equipment}` : ''}</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => selectWorkout(activeWorkout - 1)} aria-label="Show previous workout" disabled={trainingDays.length < 2} className="grid h-10 w-10 place-items-center rounded-xl border border-white/20 text-white hover:border-cyan-300 disabled:opacity-40"><ChevronLeft size={19} /></button>
          <span className="min-w-20 text-center text-sm text-slate-300">{currentWorkout?.day || 'Week'}</span>
          <button type="button" onClick={() => selectWorkout(activeWorkout + 1)} aria-label="Show next workout" disabled={trainingDays.length < 2} className="grid h-10 w-10 place-items-center rounded-xl border border-white/20 text-white hover:border-cyan-300 disabled:opacity-40"><ChevronRight size={19} /></button>
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-400">Scroll through the week to see every session. The highlighted card is your selected workout.</p>
      <section className="program-board mt-4" aria-label="Weekly workout board" onTouchStart={(event) => { touchStartX.current = event.touches[0].clientX; }} onTouchEnd={(event) => {
        if (touchStartX.current === null) return;
        const distance = touchStartX.current - event.changedTouches[0].clientX;
        touchStartX.current = null;
        if (Math.abs(distance) > 70) selectWorkout(activeWorkout + (distance > 0 ? 1 : -1));
      }}>
        {plan.weekly.map((workout, dayIndex) => <WorkoutCard
          key={workout.day}
          workout={workout}
          selected={currentWorkout?.day === workout.day}
          onSelect={() => {
            const trainingIndex = trainingDays.findIndex((day) => day.day === workout.day);
            if (trainingIndex >= 0) setActiveWorkout(trainingIndex);
          }}
          searchSwaps={(exerciseIndex, query) => searchSwaps(dayIndex, exerciseIndex, query)}
          onSwap={(exerciseIndex, name) => swapExercise(dayIndex, exerciseIndex, name)}
        />)}
      </section>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <GlassCard className="p-6"><Sparkles className="text-cyan-300" /><h2 className="mt-3 text-xl font-bold">Progressive overload</h2><p className="mt-2 text-sm leading-relaxed text-slate-300">{plan.progressiveOverload}</p></GlassCard>
        <GlassCard className="p-6"><RotateCcw className="text-cyan-300" /><h2 className="mt-3 text-xl font-bold">Recovery matters</h2><p className="mt-2 text-sm leading-relaxed text-slate-300">Rest days are part of the plan. Keep activity easy and repeat a weight when soreness or form says you are not ready to increase it.</p></GlassCard>
      </div>
      {(plan.limitationNote || plan.balanceNote || plan.customized || !MUSCLE_GROUPS.every((group) => plan.muscleFrequency?.[group] >= 2)) && <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-slate-300">
        {plan.limitationNote && <p>{plan.limitationNote}</p>}
        {plan.balanceNote && <p className="mt-2">{plan.balanceNote}</p>}
        {plan.customized && <p className="mt-2">You customized this plan. Review equipment, movement restrictions, and muscle balance for replacements.</p>}
        {!MUSCLE_GROUPS.every((group) => plan.muscleFrequency?.[group] >= 2) && <p className="mt-2">Your schedule, exercise maximum, equipment, or restrictions limit weekly coverage for some muscle groups.</p>}
      </div>}
    </>}
  </div>;
}
