import assert from 'node:assert/strict';
import fs from 'node:fs';
import { approvedPhoto, matchWgerPhotos } from './wger-photo-match.mjs';

const licenses = new Map([
  [1, { url: 'http://creativecommons.org/licenses/by/4.0/' }],
  [2, { url: 'https://creativecommons.org/licenses/by-sa/3.0/deed.en' }],
  [3, { url: 'https://creativecommons.org/licenses/by-nc/4.0/' }]
]);
const photo = (id, license = 1, extra = {}) => ({
  id, image: `https://wger.de/media/exercise-images/${id}/photo.jpg`,
  style: '4', license, license_author: 'Photographer', is_main: true, is_ai_generated: false, ...extra
});
const exercise = (id, name, equipment, images) => ({
  id, translations: [{ language: 2, name }], equipment: [{ name: equipment }], images
});

assert.equal(approvedPhoto(exercise(1, 'Squat', 'Barbell', [photo(10, 1, { is_ai_generated: true })]), licenses), null);
assert.equal(approvedPhoto(exercise(1, 'Squat', 'Barbell', [photo(10, 3)]), licenses), null);
assert.equal(approvedPhoto(exercise(1, 'Squat', 'Barbell', [photo(10, 1, { style: '3' })]), licenses), null);
assert.equal(approvedPhoto(exercise(1, 'Squat', 'Barbell', [photo(10, 1, { license_author: '' })]), licenses), null);
assert.equal(approvedPhoto(exercise(1, 'Squat', 'Barbell', [photo(10, 1, { image: 'https://elsewhere.test/photo.jpg' })]), licenses), null);
assert.equal(approvedPhoto(exercise(1, 'Squat', 'Barbell', [photo(10, 2)]), licenses).license.name, 'CC BY-SA 3.0');

const locals = [
  { name: 'Bench Press', equipment: 'Barbell' },
  { name: 'Incline Dumbbell Press', equipment: 'Dumbbells' },
  { name: 'Bench Press', equipment: 'Dumbbells' }
];
const wger = [
  exercise(1, 'Bench Press', 'Barbell', [photo(11)]),
  { ...exercise(2, 'Dumbbell Chest Press on an Incline Bench', 'Dumbbell', [photo(12)]),
    translations: [{ language: 2, name: 'Dumbbell Chest Press on an Incline Bench', aliases: [{ alias: 'Dumbbell Incline Press' }] }] },
  exercise(3, 'Bench Press', 'Dumbbell', [photo(13, 3)])
];
const result = matchWgerPhotos(locals, wger, licenses);
assert.deepEqual(result.matches.map((match) => match.local.name), ['Bench Press', 'Incline Dumbbell Press']);
assert.equal(result.matches[0].photo.image.id, 11, 'Barbell slot must use the barbell photo.');
assert.equal(result.matches[1].photo.image.id, 12, 'Dumbbell slot must use the dumbbell photo.');
assert.equal(result.matches[1].matchedName, 'Dumbbell Incline Press', 'English alias should find the verified photo.');
assert.equal(result.ambiguous.length, 0);
assert.deepEqual(result.unmatched.map((item) => item.reason), ['Matching wger exercise has no eligible real photo']);
assert.equal(result.availablePhotoExercises, 2);
assert.deepEqual(matchWgerPhotos([locals[0]], [...wger, exercise(4, 'Bench Press', 'Barbell', [photo(14)])], licenses).ambiguous, ['Bench Press']);

const source = fs.readFileSync(new URL('../src/data/exerciseVisuals.js', import.meta.url), 'utf8')
  .replace("import { getUploadedExercisePhotos } from './exerciseMedia';", 'const getUploadedExercisePhotos=()=>[];')
  .replace("import wgerPhotos from './wgerPhotos.json';", `const wgerPhotos=${JSON.stringify({ photos: {
    'Bench Press': { equipment: 'Barbell', src: '/exercises/wger/wger-11.jpg', author: 'Photographer' }
  } })};`);
const { getExerciseVisual, exerciseVisualAlt } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
assert.equal(getExerciseVisual(locals[0]).src, '/exercises/wger/wger-11.jpg');
assert.match(exerciseVisualAlt(locals[0]), /^Photo showing/);
assert.equal(getExerciseVisual(locals[2]).src, null, 'Wrong equipment must fall back to the text guide.');

console.log('wger matching, license filtering, and image slots validated.');
