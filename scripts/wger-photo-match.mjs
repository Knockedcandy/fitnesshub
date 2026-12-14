// This file is used only by the local import script. No wger token reaches the browser.
const PHOTO_STYLE = '4';
const SUPPORT_EQUIPMENT = /^(?:bench|incline bench|gym mat|exercise mat|mat)$/;

function tokens(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => ({ dumbbells: 'dumbbell', barbells: 'barbell', kettlebells: 'kettlebell',
      triceps: 'tricep', biceps: 'bicep', raises: 'raise', rows: 'row', curls: 'curl',
      presses: 'press', squats: 'squat', lunges: 'lunge', pushups: 'pushup',
      pullups: 'pullup', bands: 'band' })[token] || token);
}

function equipmentType(value) {
  const name = tokens(value).join(' ');
  if (/smith/.test(name)) return 'smith';
  if (/barbell/.test(name)) return 'barbell';
  if (/dumbbell/.test(name)) return 'dumbbell';
  if (/kettlebell/.test(name)) return 'kettlebell';
  if (/cable/.test(name)) return 'cable';
  if (/\b(?:resistance )?band\b/.test(name)) return 'band';
  if (/medicine ball/.test(name)) return 'medicine-ball';
  if (/\b(?:machine|lever)\b/.test(name)) return 'machine';
  if (/bodyweight|body weight|none|no equipment/.test(name)) return 'bodyweight';
  return null;
}

export function localEquipment(exercise) {
  return equipmentType(exercise?.equipment);
}

export function wgerEquipment(exercise) {
  const names = Array.isArray(exercise?.equipment)
    ? exercise.equipment.map((item) => typeof item === 'string' ? item : item?.name)
    : [];
  const primary = names.filter((name) => !SUPPORT_EQUIPMENT.test(String(name || '').toLowerCase()));
  if (!primary.length) return 'bodyweight';
  const types = new Set(primary.map(equipmentType));
  return types.size === 1 ? [...types][0] : null;
}

export function movementKey(name, equipment) {
  if (!equipment) return '';
  const words = tokens(name).filter((word) => word !== equipment);
  return words.length ? `${equipment}:${words.sort().join(' ')}` : '';
}

export function englishName(exercise) {
  const translation = englishTranslation(exercise);
  return String(translation?.name || '').trim();
}

function englishTranslation(exercise) {
  return (exercise?.translations || []).find((item) =>
    item?.language === 2 || item?.language?.id === 2 || item?.language?.short_name === 'en');
}

function englishNames(exercise) {
  const translation = englishTranslation(exercise);
  if (!translation) return [];
  return [translation.name, ...(translation.aliases || []).map((item) => typeof item === 'string' ? item : item?.alias)]
    .map((name) => String(name || '').trim()).filter(Boolean);
}

function licenseInfo(image, licenses) {
  const record = typeof image.license === 'object' && image.license
    ? image.license : licenses.get(Number(image.license));
  if (!record) return null;
  const raw = String(record.url || '').trim();
  let url;
  try { url = new URL(raw); } catch { return null; }
  if (!['https:', 'http:'].includes(url.protocol) || !['creativecommons.org', 'www.creativecommons.org'].includes(url.hostname)) return null;
  const path = url.pathname.toLowerCase().replace(/\/$/, '').replace(/\/deed\.[a-z-]+$/, '');
  let name;
  if (path === '/publicdomain/zero/1.0') name = 'CC0 1.0';
  else {
    const match = path.match(/^\/licenses\/(by|by-sa)\/(3\.0|4\.0)$/);
    if (!match) return null;
    name = `CC ${match[1].toUpperCase()} ${match[2]}`;
  }
  const author = String(image.license_author || '').trim();
  if (name !== 'CC0 1.0' && !author) return null;
  url.protocol = 'https:';
  return { name, url: url.toString(), author: author || 'wger contributor' };
}

function imageUrl(value) {
  let url;
  try { url = new URL(value, 'https://wger.de'); } catch { return null; }
  if (url.protocol !== 'https:' || (url.hostname !== 'wger.de' && !url.hostname.endsWith('.wger.de'))) return null;
  if (!url.pathname.startsWith('/media/') && !url.pathname.startsWith('/static/')) return null;
  return url.toString();
}

export function approvedPhoto(exercise, licenses) {
  const photos = (exercise?.images || [])
    .filter((image) => String(image?.style) === PHOTO_STYLE && image.is_ai_generated === false)
    .map((image) => ({ image, license: licenseInfo(image, licenses), url: imageUrl(image.image) }))
    .filter((item) => item.license && item.url && Number.isSafeInteger(Number(item.image.id)))
    .sort((a, b) => Number(Boolean(b.image.is_main)) - Number(Boolean(a.image.is_main)) || Number(a.image.id) - Number(b.image.id));
  return photos[0] || null;
}

export function matchWgerPhotos(localExercises, wgerExercises, licenses) {
  const index = new Map();
  const allNames = new Map();
  const namesWithoutEquipment = new Map();
  let availablePhotoExercises = 0;
  for (const exercise of wgerExercises) {
    const name = englishName(exercise);
    const equipment = wgerEquipment(exercise);
    const photo = approvedPhoto(exercise, licenses);
    if (photo) availablePhotoExercises += 1;
    for (const alias of englishNames(exercise)) {
      const key = movementKey(alias, equipment);
      if (!key) continue;
      const existing = allNames.get(key) || [];
      if (!existing.some((item) => item.id === exercise.id)) allNames.set(key, [...existing, exercise]);
      const bareKey = key.slice(key.indexOf(':') + 1);
      namesWithoutEquipment.set(bareKey, new Set([...(namesWithoutEquipment.get(bareKey) || []), equipment]));
      if (!photo) continue;
      const candidates = index.get(key) || [];
      if (!candidates.some((item) => item.exercise.id === exercise.id))
        index.set(key, [...candidates, { exercise, name, photo, matchedName: alias }]);
    }
  }

  const matches = [];
  const ambiguous = [];
  const unmatched = [];
  for (const local of localExercises) {
    const key = movementKey(local.name, localEquipment(local));
    const candidates = index.get(key) || [];
    if (candidates.length === 1) matches.push({ local, ...candidates[0] });
    if (candidates.length > 1) ambiguous.push(local.name);
    if (!candidates.length) {
      let reason = 'No matching wger exercise name';
      if (!key) reason = 'Equipment is not mapped safely';
      else if (allNames.has(key)) reason = 'Matching wger exercise has no eligible real photo';
      else if (namesWithoutEquipment.has(key.slice(key.indexOf(':') + 1))) reason = 'Name found with different equipment';
      unmatched.push({ name: local.name, equipment: local.equipment, reason });
    }
  }
  return { matches, ambiguous, unmatched, availablePhotoExercises };
}
