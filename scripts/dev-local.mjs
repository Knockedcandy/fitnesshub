import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Accept both the usual local command and preview runners that pass Vite-style flags.
const input = process.argv.slice(2);
const nextArgs = ['dev'];
for (let index = 0; index < input.length; index += 1) {
  const option = input[index];
  if (option === '--strictPort') continue;
  if (option === '--host' || option === '--hostname') {
    nextArgs.push('--hostname', input[++index]);
  } else if (option === '--port') {
    nextArgs.push('--port', input[++index]);
  } else if (option.startsWith('--host=')) {
    nextArgs.push('--hostname', option.slice('--host='.length));
  } else {
    nextArgs.push(option);
  }
}

const executable = fileURLToPath(new URL('../node_modules/next/dist/bin/next', import.meta.url));
let photoCount = 0;
try {
  photoCount = Object.keys(JSON.parse(readFileSync(new URL('../src/data/wgerPhotos.json', import.meta.url), 'utf8')).photos || {}).length;
} catch { /* Fresh checkout: the importer will create the manifest. */ }
const sync = process.env.WGER_API_KEY?.trim() && !photoCount
  ? spawn(process.execPath, [fileURLToPath(new URL('./sync-wger-photos.mjs', import.meta.url))], { stdio: 'inherit' })
  : null;
sync?.on('exit', (code) => {
  if (code) console.warn('Photo import did not finish. Existing exercise images are still available. Run npm run sync:wger to retry.');
});
const child = spawn(process.execPath, [executable, ...nextArgs], { stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { child.kill(signal); sync?.kill(signal); });
child.on('exit', (code) => { process.exitCode = code ?? 1; });
