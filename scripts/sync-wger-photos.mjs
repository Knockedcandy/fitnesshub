import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { exercises } from '../src/data/exercises.js';
import { matchWgerPhotos } from './wger-photo-match.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const key = process.env.WGER_API_KEY?.trim();
if (!key) {
  console.error('Add WGER_API_KEY to .env.local, then run npm run sync:wger.');
  process.exit(1);
}

const headers = { Accept: 'application/json', Authorization: `Token ${key}` };
const manifestPath = path.join(root, 'src/data/wgerPhotos.json');
const imageDir = path.join(root, 'public/exercises/wger');
const reviewPath = path.join(root, 'WGER_PHOTO_REVIEW.md');

function apiUrl(value, endpoint) {
  const url = new URL(value, 'https://wger.de');
  if (url.protocol !== 'https:' || url.hostname !== 'wger.de' ||
      !url.pathname.startsWith(`/api/v2/${endpoint}/`)) throw new Error('Unexpected wger pagination URL.');
  return url;
}

async function fetchPages(endpoint) {
  let next = `https://wger.de/api/v2/${endpoint}/?limit=100`;
  const seen = new Set();
  const items = [];
  while (next) {
    const url = apiUrl(next, endpoint).toString();
    if (seen.has(url) || seen.size >= 100) throw new Error(`Unexpected pagination for ${endpoint}.`);
    seen.add(url);
    const response = await fetch(url, { headers, redirect: 'error', signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw new Error(`wger ${endpoint} returned HTTP ${response.status}${response.status === 429 ? ` (retry after ${response.headers.get('Retry-After') || 'later'})` : ''}.`);
    const data = await response.json();
    if (!Array.isArray(data.results)) throw new Error(`Unexpected wger ${endpoint} response.`);
    items.push(...data.results);
    next = data.next;
  }
  return items;
}

function detectFormat(bytes) {
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg';
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'png';
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

async function downloadPhoto(url) {
  // Never send the token to a photo URL or follow redirects to another host.
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30_000) });
  if (!response.ok || !response.body) throw new Error(`Photo returned HTTP ${response.status}.`);
  const chunks = [];
  let length = 0;
  for await (const chunk of response.body) {
    length += chunk.length;
    if (length > 5_000_000) {
      await response.body.cancel().catch(() => {});
      throw new Error('Photo is larger than 5 MB.');
    }
    chunks.push(chunk);
  }
  const bytes = Buffer.concat(chunks);
  const ext = detectFormat(bytes);
  if (!ext || bytes.length < 500) throw new Error('Unsupported or invalid image file.');
  return { bytes, ext };
}

async function atomicWrite(filename, content) {
  const temp = `${filename}.${process.pid}.tmp`;
  try {
    await fs.writeFile(temp, content);
    await fs.rename(temp, filename);
  } finally {
    await fs.rm(temp, { force: true });
  }
}

function safeCell(value) {
  return String(value || '').replace(/[|\r\n]/g, ' ').trim();
}

function safeExternalUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.toString() : null;
  } catch { return null; }
}

async function main() {
  const openExercises = JSON.parse(await fs.readFile(path.join(root, 'src/data/openExercises.json'), 'utf8'));
  console.log('Reading the wger exercise and license catalogs...');
  const [wgerExercises, rawLicenses] = await Promise.all([fetchPages('exerciseinfo'), fetchPages('license')]);
  const licenses = new Map(rawLicenses.map((record) => [Number(record.id), record]));
  const localExercises = [...exercises, ...openExercises];
  const { matches, ambiguous, unmatched, availablePhotoExercises } = matchWgerPhotos(localExercises, wgerExercises, licenses);
  console.log(`${availablePhotoExercises} of ${wgerExercises.length} wger exercises have an eligible real photo.`);
  console.log(`Found ${matches.length} name or alias + equipment matches; ${ambiguous.length} ambiguous entries skipped.`);
  await fs.mkdir(imageDir, { recursive: true });
  const photos = {};
  const failures = [];
  for (const { local, exercise, name, photo } of matches) {
    try {
      const { bytes, ext } = await downloadPhoto(photo.url);
      const file = `wger-${photo.image.id}.${ext}`;
      await atomicWrite(path.join(imageDir, file), bytes);
      photos[local.name] = {
        equipment: local.equipment,
        src: `/exercises/wger/${file}`,
        author: photo.license.author,
        authorUrl: safeExternalUrl(photo.image.license_author_url),
        title: String(photo.image.license_title || '').trim().slice(0, 300),
        originalUrl: safeExternalUrl(photo.image.license_object_url),
        derivativeUrl: safeExternalUrl(photo.image.license_derivative_source_url),
        licenseName: photo.license.name,
        licenseUrl: photo.license.url,
        sourceUrl: photo.url,
        wgerName: name,
        wgerId: exercise.id
      };
    } catch (error) {
      failures.push(`${local.name}: ${error.message}`);
      console.warn(`Skipped ${local.name}: ${error.message}`);
    }
  }
  const ordered = Object.fromEntries(Object.entries(photos).sort(([a], [b]) => a.localeCompare(b)));
  await atomicWrite(manifestPath, `${JSON.stringify({ photos: ordered }, null, 2)}\n`);
  const rows = Object.entries(ordered).map(([local, value]) =>
    `| ${safeCell(local)} | ${safeCell(value.equipment)} | ${safeCell(value.wgerName)} | ${safeCell(value.author)} | [${safeCell(value.licenseName)}](${value.licenseUrl}) | [Photo](${value.sourceUrl}) |`);
  const gaps = [
    ...unmatched,
    ...ambiguous.map((name) => ({ name, equipment: localExercises.find((item) => item.name === name)?.equipment, reason: 'Multiple wger photos; review manually' })),
    ...failures.map((item) => ({ name: item.slice(0, item.indexOf(': ')), equipment: '', reason: `Download error: ${item.slice(item.indexOf(': ') + 2)}` }))
  ].sort((a, b) => a.name.localeCompare(b.name));
  const gapCounts = Object.entries(Object.groupBy(gaps, (item) => item.reason)).map(([reason, items]) => `- ${reason}: ${items.length}`);
  const report = [
    '# wger photo import review', '',
    `Imported ${rows.length} photos for ${localExercises.length} local exercises.`,
    `Only ${availablePhotoExercises} of ${wgerExercises.length} wger exercises in this API snapshot have an eligible real photo. A wger key does not add photos to exercises that lack them.`,
    'An exact normalized English name or official alias and equipment type were required. Review every result visually before publishing the downloaded photos.',
    'Photos are unmodified. Each in-app photo credit links to the source and its individual Creative Commons license.', '',
    '## Why photos are still missing', '', ...gapCounts, '',
    'For many of these exercises there is simply no matching wger photo. Do not assign an unrelated exercise photo to fill a slot.', '',
    '## Imported photos', '',
    '| Local exercise | Equipment | wger exercise | Author | License | Source |',
    '| --- | --- | --- | --- | --- | --- |', ...rows, '',
    '## Missing photos', '',
    '| Local exercise | Equipment | Reason |', '| --- | --- | --- |',
    ...gaps.map((item) => `| ${safeCell(item.name)} | ${safeCell(item.equipment)} | ${safeCell(item.reason)} |`), ''
  ].join('\n');
  await atomicWrite(reviewPath, report);
  console.log(`Saved ${rows.length} photos. Review WGER_PHOTO_REVIEW.md, then reload localhost:3000.`);
}

main().catch((error) => { console.error(`wger photo sync failed: ${error.message}`); process.exitCode = 1; });
