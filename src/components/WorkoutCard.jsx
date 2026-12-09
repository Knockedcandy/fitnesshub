'use client';

import { useState } from 'react';
import { BookOpen, Clock3, Repeat2, Search, Wind } from 'lucide-react';
import ExerciseTutorialModal from './ExerciseTutorialModal';
import ExerciseLoadTracker from './ExerciseLoadTracker';

export default function WorkoutCard({ workout, searchSwaps, onSwap, selected = false, onSelect }) {
  const [exercise, setExercise] = useState(null);
  const [swapIndex, setSwapIndex] = useState(null);
  const [swapQuery, setSwapQuery] = useState('');
  const [saving, setSaving] = useState(false);
  const [swapError, setSwapError] = useState('');
  const isRest = !(workout.isTrainingDay ?? workout.split !== 'Rest');

  async function chooseSwap(index, name) {
    if (saving || !onSwap) return;
    setSaving(true);
    setSwapError('');
    try {
      await onSwap(index, name);
      setSwapIndex(null);
      setSwapQuery('');
    } catch (error) {
      setSwapError(error.message || 'Could not save the replacement. Try again.');
    } finally { setSaving(false); }
  }

  return <article id={`workout-${workout.day}`} className="workout-column">
    <div className="workout-column-heading">
      <button type="button" onClick={onSelect} disabled={isRest} aria-pressed={selected} className="min-w-0 text-left disabled:cursor-default">
        <span className="block text-xs font-bold uppercase tracking-[.16em] text-slate-400">{workout.day}</span>
        <span className="mt-1 block truncate text-xl font-bold text-white">{isRest ? 'Rest & recover' : workout.split}</span>
      </button>
      <span className="shrink-0 rounded-full border border-white/15 px-2.5 py-1 text-xs text-slate-400">{isRest ? 'REST' : `${workout.exercises?.length || 0} MOVES`}</span>
    </div>

    {isRest ? <div className="workout-panel mt-4 min-h-44">
      <Wind className="text-cyan-300" size={23} />
      <h4 className="mt-5 text-xl font-bold">Make room to recover.</h4>
      <p className="mt-2 text-sm leading-relaxed text-slate-300">Walk, stretch, hydrate, and sleep well. Your next session will be here when you are ready.</p>
    </div> : <>
      <div className={`workout-panel mt-4 ${selected ? 'workout-panel--active' : ''}`}>
        <div className="flex items-start justify-between gap-3">
          <div><p className={`text-xs font-bold uppercase tracking-[.16em] ${selected ? 'text-slate-800' : 'text-cyan-300'}`}>Training session</p><h4 className="mt-1 text-lg font-bold">{workout.split}</h4></div>
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${selected ? 'bg-black/10' : 'bg-white/10'}`}>{workout.exercises?.length || 0} exercises</span>
        </div>

        <ol className="mt-3">
          {workout.exercises.map((item, index) => {
            const repetitionLabel = String(item.reps).includes('sec') ? item.reps : `${item.reps} reps`;
            const matches = swapIndex === index && swapQuery.trim() && searchSwaps ? searchSwaps(index, swapQuery) : [];
            return <li key={`${workout.day}-${index}`} className="workout-row">
              <div className="flex items-start gap-3">
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold ${selected ? 'bg-black/10' : 'bg-white/10 text-cyan-200'}`}>{String(index + 1).padStart(2, '0')}</span>
                <div className="min-w-0">
                  <h5 className="break-words font-semibold leading-snug">{item.name}</h5>
                  <p className="workout-muted mt-1 text-xs">{item.sets} sets × {repetitionLabel} · {item.rest} rest</p>
                  <p className="workout-muted mt-1 text-xs">{item.equipment}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => setExercise(item)} className="workout-action"><BookOpen size={13} className="mr-1 inline" />Tutorial</button>
                <ExerciseLoadTracker exercise={item} />
                {searchSwaps && <button type="button" aria-expanded={swapIndex === index} onClick={() => { setSwapIndex(swapIndex === index ? null : index); setSwapQuery(''); setSwapError(''); }} className="workout-action"><Repeat2 size={13} className="mr-1 inline" />Replace</button>}
              </div>
              {item.beginnerModification && <p className="workout-muted mt-2 text-xs"><b>Make it easier:</b> {item.beginnerModification}</p>}
              {swapIndex === index && <div className="mt-3 rounded-xl border border-[#dce6da] bg-white p-3 text-[#26342b]" aria-label={`Replacements for ${item.name}`}>
                <label className="block text-sm font-semibold" htmlFor={`swap-${workout.day}-${index}`}>Search replacement movements</label>
                <div className="relative mt-2"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input id={`swap-${workout.day}-${index}`} type="search" className="field pl-9" value={swapQuery} onChange={(event) => setSwapQuery(event.target.value)} maxLength={70} placeholder="Row, chest, dumbbell..." /></div>
                {swapError && <p role="alert" className="mt-2 text-xs text-amber-200">{swapError}</p>}
                {swapQuery.trim() && <p role="status" className="mt-2 text-xs text-slate-400">{matches.length ? `${matches.length} matching movements` : 'No movements found. Try another name or muscle.'}</p>}
                {matches.length > 0 && <div className="mt-2 max-h-56 space-y-1 overflow-y-auto">
                  {matches.map(({ exercise: option, advisory }) => <button type="button" key={option.name} disabled={saving} onClick={() => chooseSwap(index, option.name)} className="block w-full rounded-lg border border-white/10 p-2 text-left text-sm hover:border-cyan-300 disabled:opacity-50"><span className="block font-semibold">{option.name}</span><span className="block text-xs text-slate-400">{option.equipment} · {option.muscle}</span>{advisory && <span className="block text-xs text-amber-200">{advisory}</span>}</button>)}
                </div>}
              </div>}
            </li>;
          })}
        </ol>
      </div>
      <div className="workout-panel mt-3 text-sm">
        <p className="flex items-center gap-2 font-bold text-cyan-200"><Clock3 size={16} />Before & after</p>
        <p className="mt-3 text-slate-300"><b className="text-white">Warmup:</b> {workout.warmup}</p>
        <p className="mt-2 text-slate-300"><b className="text-white">Cooldown:</b> {workout.cooldown}</p>
      </div>
    </>}
    {exercise && <ExerciseTutorialModal exercise={exercise} onClose={() => setExercise(null)} />}
  </article>;
}
