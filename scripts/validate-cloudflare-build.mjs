import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const output = '.cloudflare/output/v0/workers/default';
const assets = join(output, 'assets');
const worker = JSON.parse(readFileSync(join(output, 'worker.config.json'), 'utf8'));
const build = JSON.parse(readFileSync('.cloudflare/output/v0/config.json', 'utf8'));

assert.equal(worker.name, 'fitnesshub', 'Worker name must match the Cloudflare project');
assert.equal(worker.env?.ASSETS?.type, 'assets', 'Static asset binding is missing');
assert.ok(worker.compatibilityFlags?.includes('nodejs_compat'), 'Node compatibility flag is missing');
assert.equal(build.buildContext?.mode, 'production', 'Expected production output');
assert.ok(existsSync(join(output, 'bundle', 'index.js')), 'Worker entrypoint is missing');

function filesUnder(directory) {
  const files = [];
  const pending = [directory];
  while (pending.length) {
    const current = pending.pop();
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) pending.push(path);
      else if (entry.isFile()) files.push(path);
    }
  }
  return files;
}

const files = filesUnder(assets);
const photoRoot = join('exercises', 'imported');
const photoFiles = filesUnder(join('public', photoRoot));
assert.ok(files.length <= 20_000, `Too many static assets for Workers Free: ${files.length}`);
for (const file of files) {
  assert.ok(statSync(file).size <= 25 * 1024 * 1024, `Asset exceeds 25 MiB: ${file}`);
}
for (const file of photoFiles) {
  const correspondingAsset = join(assets, photoRoot, relative(join('public', photoRoot), file));
  assert.ok(existsSync(correspondingAsset), `Exercise photo missing from Worker output: ${file}`);
}

console.log(`Cloudflare output checked locally: Worker entrypoint, ${files.length} static assets, ${photoFiles.length} exercise photos, and per-file size limits.`);
