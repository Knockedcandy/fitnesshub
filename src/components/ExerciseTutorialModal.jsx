'use client';

import Image from 'next/image';
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { exerciseVisualAlt, getExerciseVisual } from '@/data/exerciseVisuals';
import { getExerciseGuide } from '@/data/exerciseMedia';
import ExercisePhotoCredit from './ExercisePhotoCredit';

export default function ExerciseTutorialModal({ exercise, onClose }) {
  const titleId = useId();
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  const visual = getExerciseVisual(exercise);
  const guide = getExerciseGuide(exercise);
  const hasUploadedPhotos = guide.photos.length > 0;
  const targetMuscles = Array.isArray(exercise.muscles) && exercise.muscles.length
    ? exercise.muscles
    : [exercise.muscle].filter(Boolean);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
      if (event.key === 'Tab') {
        const controls = dialogRef.current?.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]');
        const first = controls?.[0];
        const last = controls?.[controls.length - 1];
        if (first && (event.shiftKey ? document.activeElement === first : document.activeElement === last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    }
    window.addEventListener('keydown', onKeyDown);
    closeRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4" onMouseDown={onClose}>
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass max-h-[90vh] w-full max-w-4xl overflow-auto p-6"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-cyan-300">Exercise tutorial</p>
            <h2 id={titleId} className="text-3xl font-black">{exercise.name}</h2>
            <p className="mt-2 text-sm text-slate-400">{exercise.muscle} • {exercise.equipment} • {exercise.difficulty}</p>
          </div>
          <button ref={closeRef} type="button" className="btn-secondary" onClick={onClose}>Close</button>
        </div>
        {hasUploadedPhotos ? <div className="mt-6 flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-4">
          <span className="text-xs font-bold uppercase tracking-[.16em] text-cyan-300">Target muscles</span>
          {targetMuscles.map((muscle) => <span key={muscle} className="rounded-full bg-cyan-300/10 px-3 py-1 text-xs text-cyan-100">{muscle}</span>)}
          <span className="ml-auto text-xs text-slate-400">{guide.photos.length} ordered exercise photos in the guide below</span>
        </div> : visual.src ? <figure className="mt-6 overflow-hidden rounded-3xl border border-white/10 bg-slate-950/70">
          <Image
            src={visual.src}
            alt={exerciseVisualAlt(exercise)}
            width={1536}
            height={1024}
            sizes="(min-width: 768px) 820px, 92vw"
            className="aspect-[3/2] h-auto w-full object-contain"
            priority
          />
          <figcaption className="border-t border-white/10 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-[.16em] text-cyan-300">Target muscles</span>
              {targetMuscles.map((muscle) => <span key={muscle} className="rounded-full bg-cyan-300/10 px-3 py-1 text-xs text-cyan-100">{muscle}</span>)}
            </div>
            <ExercisePhotoCredit photo={visual.photo} className="mt-3 text-slate-400" />
          </figcaption>
        </figure> : <div className="mt-6 rounded-3xl border border-cyan-300/15 bg-gradient-to-br from-violet-400/10 to-cyan-400/10 p-6"><BookOpen className="text-cyan-200" size={28} /><p className="mt-3 text-sm text-slate-300">No exercise photo is available for this entry. {guide.instructions.length ? 'Use the written steps below to review the movement.' : 'This entry also has no written steps; ask a qualified coach for instruction.'}</p><div className="mt-4 flex flex-wrap gap-2">{targetMuscles.map((muscle) => <span key={muscle} className="rounded-full bg-cyan-300/10 px-3 py-1 text-xs text-cyan-100">{muscle}</span>)}</div></div>}
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <section className={hasUploadedPhotos ? 'md:col-span-2' : undefined}>
            <h3 className="font-bold">How to do it</h3>
            {guide.instructions.length ? <ol className={hasUploadedPhotos ? 'mt-3 space-y-3' : 'mt-2 list-decimal space-y-2 pl-5 text-slate-300'}>
              {guide.instructions.map((item, stepIndex) => <li key={stepIndex} className={hasUploadedPhotos ? 'rounded-2xl border border-white/10 bg-white/5 p-4' : undefined}>
                {hasUploadedPhotos ? <div className="flex items-start gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cyan-300/15 text-xs font-bold text-cyan-200">{stepIndex + 1}</span><p className="pt-0.5 leading-relaxed text-slate-200">{item}</p></div> : item}
                {hasUploadedPhotos && guide.photoSteps.includes(stepIndex) && <div className={`mt-4 grid gap-3 ${guide.photoSteps.filter((index) => index === stepIndex).length > 1 ? 'sm:grid-cols-2' : ''}`}>
                  {guide.photos.map((src, index) => guide.photoSteps[index] === stepIndex && <figure key={src} className="max-w-xl overflow-hidden rounded-xl border border-white/10 bg-slate-950/80">
                    <Image src={src} alt={`${exercise.name}, demonstration photo ${index + 1} of ${guide.photos.length}`} width={850} height={567} sizes="(min-width: 768px) 640px, 85vw" className="aspect-[3/2] h-auto w-full object-contain" />
                    <figcaption className="border-t border-white/10 px-3 py-2 text-xs text-slate-400">Photo {index + 1} of {guide.photos.length}</figcaption>
                  </figure>)}
                </div>}
              </li>)}
            </ol> : <p className="mt-2 text-sm text-slate-300">This archive entry has no written instructions. Review both demonstration photos below and seek qualified instruction before trying a new movement.</p>}
            {hasUploadedPhotos && !guide.instructions.length && <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {guide.photos.map((src, index) => <figure key={src} className="overflow-hidden rounded-xl border border-white/10 bg-slate-950/80">
                <Image src={src} alt={`${exercise.name}, demonstration photo ${index + 1} of ${guide.photos.length}`} width={850} height={567} sizes="(min-width: 768px) 380px, 85vw" className="aspect-[3/2] h-auto w-full object-contain" />
                <figcaption className="border-t border-white/10 px-3 py-2 text-xs text-slate-400">Photo {index + 1} of {guide.photos.length}</figcaption>
              </figure>)}
            </div>}
          </section>
          {!!exercise.mistakes?.length && <section>
            <h3 className="font-bold">Common mistakes</h3>
            <ul className="mt-2 list-disc space-y-2 pl-5 text-slate-300">{(exercise.mistakes || []).map((item) => <li key={item}>{item}</li>)}</ul>
          </section>}
          {exercise.beginnerModification && <section>
            <h3 className="font-bold">Beginner modification</h3>
            <p className="mt-2 text-slate-300">{exercise.beginnerModification}</p>
          </section>}
          {exercise.progression && <section>
            <h3 className="font-bold">How to progress</h3>
            <p className="mt-2 text-slate-300">{exercise.progression}</p>
          </section>}
        </div>
        <p className="mt-5 text-sm text-amber-200">Stop if you feel sharp pain. Injury-specific questions need a qualified medical or rehabilitation professional.</p>
      </motion.div>
    </div>,
    document.body
  );
}
