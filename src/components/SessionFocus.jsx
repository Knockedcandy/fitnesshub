'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, BookOpen, Check, Clock3 } from 'lucide-react';
import ExerciseLoadTracker from './ExerciseLoadTracker';
import ExerciseTutorialModal from './ExerciseTutorialModal';
import ExercisePhotoCredit from './ExercisePhotoCredit';
import { getExerciseLoads } from '@/local/database';
import { exerciseVisualAlt, getExerciseVisual } from '@/data/exerciseVisuals';

export default function SessionFocus({ workout, completed, onComplete, saving }) {
  const [index, setIndex] = useState(0);
  const [tutorial, setTutorial] = useState(false);
  const [lastLoad, setLastLoad] = useState(null);
  const [seconds, setSeconds] = useState(0);
  const exercises = workout?.exercises || [];
  const exercise = exercises[index];
  const exerciseName = exercise?.name;
  useEffect(() => {
    if (!exerciseName) return undefined;
    let active = true;
    const refresh = () => getExerciseLoads(exerciseName).then((entries) => { if (active) setLastLoad(entries.at(-1) || null); }, () => { if (active) setLastLoad(null); });
    void refresh();
    window.addEventListener('fitlifehub:exercise-loads-changed', refresh);
    return () => { active = false; window.removeEventListener('fitlifehub:exercise-loads-changed', refresh); };
  }, [exerciseName]);
  useEffect(() => {
    if (seconds <= 0) return undefined;
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);
  if (!exercise) return null;
  const visual = getExerciseVisual(exercise);
  const restSeconds = Math.max(15, Math.min(300, Number.parseInt(exercise.rest, 10) || 60));
  return <section className="session-focus mt-8 overflow-hidden" aria-label="Focused training session">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e1e9e0] px-5 py-4 md:px-7">
      <div><p className="app-eyebrow">Train · {workout.day}</p><h2 className="mt-1 text-xl font-bold">{workout.split}</h2></div>
      <span className="rounded-full bg-[#eaf3e8] px-3 py-1.5 text-xs font-bold text-[#315940]">Move {index + 1} of {exercises.length}</span>
    </div>
    <div className="session-step-track" aria-label={`Exercise ${index + 1} of ${exercises.length}`}>{exercises.map((item, step) => <span key={`${item.name}-${step}`} className={step <= index ? 'is-current' : ''} />)}</div>
    <div className="session-focus-body grid gap-6 p-5 md:p-7 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,.8fr)] xl:items-center">
      <div className="session-focus-visual relative overflow-hidden">
        {visual.src ? <Image src={visual.src} alt={exerciseVisualAlt(exercise)} width={1536} height={1024} sizes="(min-width:1280px) 34vw, 90vw" className="aspect-[3/2] h-auto w-full object-contain" /> : <div className="grid aspect-[3/2] place-items-center text-[#527d65]"><BookOpen size={48} /><span className="sr-only">Written movement guide available</span></div>}
        {visual.photo && <ExercisePhotoCredit photo={visual.photo} className="px-3 py-2 text-[#596b60]" />}
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-[.14em] text-[#527d65]">Current exercise</p>
        <h3 className="mt-2 text-2xl font-bold leading-tight md:text-3xl">{exercise.name}</h3>
        <p className="mt-3 text-sm leading-relaxed text-[#596b60]">{exercise.sets} sets × {String(exercise.reps).includes('sec') ? exercise.reps : `${exercise.reps} reps`} · {exercise.equipment}</p>
        <div className="mt-5 rounded-xl bg-[#f2f6f0] p-4 text-sm"><p className="font-bold text-[#315940]">Your last recorded weight</p><p className="mt-1 text-[#536758]">{lastLoad ? `${lastLoad.weight} lb · ${lastLoad.sets} sets × ${lastLoad.reps} reps` : 'No weight recorded yet. Choose a comfortable starting point.'}</p></div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setTutorial(true)} className="btn-secondary"><BookOpen size={16} />Tutorial</button>
          <ExerciseLoadTracker exercise={exercise} />
          <button type="button" onClick={() => setSeconds(restSeconds)} className="btn-secondary"><Clock3 size={16} />{seconds > 0 ? `Rest ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : `Rest ${exercise.rest}`}</button>
        </div>
        <div className="mt-7 flex flex-wrap gap-2 border-t border-[#e1e9e0] pt-5">
          <button type="button" className="btn-secondary" disabled={index === 0} onClick={() => { setIndex(index - 1); setLastLoad(null); setSeconds(0); }}><ArrowLeft size={16} />Previous move</button>
          {index < exercises.length - 1 ? <button type="button" className="btn-primary" onClick={() => { setIndex(index + 1); setLastLoad(null); setSeconds(0); }}>Next move <ArrowRight size={16} /></button> : <button type="button" className="btn-primary" disabled={completed || saving} onClick={onComplete}><Check size={16} />{completed ? 'Workout complete' : saving ? 'Saving...' : 'Mark workout complete'}</button>}
        </div>
        <p className="mt-3 text-xs text-[#667a6a]">Log a weight for each movement when you are ready. You can review the whole week below.</p>
      </div>
    </div>
    {tutorial && <ExerciseTutorialModal exercise={exercise} onClose={() => setTutorial(false)} />}
  </section>;
}
