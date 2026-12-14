import uploadedExerciseMedia from './uploadedExerciseMedia.json';

// A source ID, or a reviewed exact-name match for the original curated set,
// determines the image slot. Never match a photo by a fuzzy search term.
export function getUploadedExercisePhotos(exercise) {
  const id = exercise?.sourceId || uploadedExerciseMedia.curatedIds[exercise?.name];
  return uploadedExerciseMedia.byId[id] || [];
}

export function getExerciseGuide(exercise) {
  const photos = getUploadedExercisePhotos(exercise);
  const instructions = uploadedExerciseMedia.curatedInstructions[exercise?.name]
    || exercise?.instructions || [];
  if (!photos.length || !instructions.length) return { photos, instructions, photoSteps: [] };

  // Place image 0 after setup and image 1 after the first movement instruction.
  // The source describes several setup steps for some exercises; their exact
  // start pose therefore belongs after the step that says "starting position".
  const setupIndex = Math.max(0, instructions.findIndex((step) => /start(?:ing)? position|start(?:ing)? point/i.test(step)));
  const movementIndex = instructions.findIndex((step, index) => index > setupIndex
    && /\b(?:lift|raise|lower|press|push|pull|curl|extend|flex|bend|rotate|move|squat|lunge|crunch|reverse|step|bring|jump|hold|drive|contract)\b/i.test(step));
  const secondIndex = movementIndex >= 0 ? movementIndex : Math.min(setupIndex + 1, instructions.length - 1);
  return { photos, instructions, photoSteps: photos.map((_, index) => index === 0 ? setupIndex : secondIndex) };
}
