import { spawn } from 'node:child_process';

const processes = [];
const start = (name, command, args) => {
  const child = spawn(command, args, { stdio: 'inherit', shell: process.platform === 'win32' });
  processes.push(child);
  child.on('exit', code => {
    if (code && code !== 0) console.log(`${name} завершился с кодом ${code}`);
  });
};

start('API', 'node', ['server/server.mjs']);
start('CLIENT', 'npx', ['vite', '--host', '0.0.0.0']);

const shutdown = () => {
  for (const child of processes) child.kill('SIGTERM');
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
