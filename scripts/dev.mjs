import { spawn, spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const viteArgs = process.argv.slice(2);
let isShuttingDown = false;

function run(script, args, cwd) {
  const child = spawn(process.execPath, [script, ...args], { cwd, stdio: 'inherit' });

  child.on('error', (error) => {
    console.error(`Не удалось запустить процесс: ${error.message}`);
    stopAll(1);
  });

  child.on('exit', (code) => {
    if (!isShuttingDown) {
      stopAll(code ?? 1);
    }
  });

  return child;
}

const children = [
  run(
    path.join(root, 'server', 'node_modules', '@nestjs', 'cli', 'bin', 'nest.js'),
    ['start', '--watch'],
    path.join(root, 'server'),
  ),
  run(
    path.join(root, 'client', 'node_modules', 'vite', 'bin', 'vite.js'),
    viteArgs,
    path.join(root, 'client'),
  ),
];

function stopAll(exitCode = 0) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  for (const child of children) {
    if (!child.pid || child.exitCode !== null) continue;

    if (process.platform === 'win32') {
      spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      child.kill('SIGTERM');
    }
  }

  process.exitCode = exitCode;
}

process.once('SIGINT', () => stopAll(0));
process.once('SIGTERM', () => stopAll(0));
