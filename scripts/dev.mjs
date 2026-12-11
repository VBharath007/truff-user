import { spawn } from 'node:child_process';
import path from 'node:path';

const args = process.argv.slice(2);
let port = process.env.PORT || '3000';
let host = '0.0.0.0';

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg.startsWith('--port=')) {
    port = arg.split('=')[1] || port;
  } else if ((arg === '--port' || arg === '-p') && args[i + 1]) {
    port = args[++i];
  } else if (arg.startsWith('--host=')) {
    host = arg.split('=')[1] || host;
  } else if (arg.startsWith('--hostname=')) {
    host = arg.split('=')[1] || host;
  } else if ((arg === '--host' || arg === '--hostname' || arg === '-H') && args[i + 1]) {
    host = args[++i];
  }
}

const nextBin = path.resolve(process.cwd(), 'node_modules', 'next', 'dist', 'bin', 'next');

const child = spawn(process.execPath, [nextBin, 'dev', '-p', String(port), '-H', host], {
  stdio: 'inherit',
  env: {
    ...process.env,
    PORT: String(port),
  },
});

const forwardSignal = (signal) => {
  if (!child.killed) {
    child.kill(signal);
  }
};

process.on('SIGINT', () => forwardSignal('SIGINT'));
process.on('SIGTERM', () => forwardSignal('SIGTERM'));

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
  } else {
    process.exit(code ?? 0);
  }
});
