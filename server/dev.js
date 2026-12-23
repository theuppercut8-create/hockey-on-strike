import { spawn } from 'child_process';

const isWin = process.platform === 'win32';

const api = spawn('node', ['server/index.js'], {
  stdio: 'inherit',
  shell: isWin,
});

const web = spawn(isWin ? 'npx.cmd' : 'npx', ['vite', '--host'], {
  stdio: 'inherit',
  shell: isWin,
});

function cleanup() {
  api.kill();
  web.kill();
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
