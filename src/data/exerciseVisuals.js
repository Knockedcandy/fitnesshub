import wgerPhotos from './wgerPhotos.json';
import { getUploadedExercisePhotos } from './exerciseMedia';

function exerciseFocus(exercise) {
  if (Array.isArray(exercise?.muscles) && exercise.muscles.length) return exercise.muscles;
  return exercise?.muscle ? [exercise.muscle] : ['Primary working muscles'];
}

export function getExerciseVisual(exercise) {
  const uploadedPhotos = getUploadedExercisePhotos(exercise);
  if (uploadedPhotos.length) {
    return { src: uploadedPhotos[0], label: `${uploadedPhotos.length} exercise ${uploadedPhotos.length === 1 ? 'photo' : 'photos'}`,
      focus: exerciseFocus(exercise), uploadedPhotos };
  }
  const photo = wgerPhotos.photos?.[exercise?.name];
  if (photo && photo.equipment?.toLowerCase() === exercise?.equipment?.toLowerCase() &&
      /^\/exercises\/wger\/wger-\d+\.(?:jpg|png|webp)$/.test(photo.src)) {
    return { src: photo.src, label: 'Exercise photo', focus: exerciseFocus(exercise), photo };
  }
  return { src: null, label: 'Text guide', focus: exerciseFocus(exercise) };
}

export function exerciseVisualAlt(exercise) {
  const uploadedPhotos = getUploadedExercisePhotos(exercise);
  if (uploadedPhotos.length) return `Demonstration photo 1 of ${uploadedPhotos.length} for ${exercise?.name || 'this exercise'}.`;
  if (getExerciseVisual(exercise).photo) return `Photo showing ${exercise?.name || 'this exercise'}.`;
  return `Written movement guide for ${exercise?.name || 'this exercise'}.`;
}
