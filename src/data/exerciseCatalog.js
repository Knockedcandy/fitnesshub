import { exercises } from './exercises';
import openExercises from './openExercises.json';
import uploadedExercises from './uploadedExercises.json';
import { getExerciseVisual } from './exerciseVisuals';

// Keep an exercise visible or selectable only when it has an actual photo.
// The earlier source entries remain available for migration and data imports.
export const exerciseCatalog = [...exercises, ...openExercises, ...uploadedExercises]
  .filter((exercise) => Boolean(getExerciseVisual(exercise).src));
