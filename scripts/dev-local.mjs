import { spawn } from 'node:child_process';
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
const child = spawn(process.execPath, [executable, ...nextArgs], { stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('exit', (code) => { process.exitCode = code ?? 1; });
