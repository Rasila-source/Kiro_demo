// Starts both backend and frontend concurrently
const { spawn } = require('child_process');
const path = require('path');

const root = path.join(__dirname, '..');

function run(cmd, args, cwd, label, color) {
  const proc = spawn(cmd, args, { cwd, shell: true, stdio: 'pipe' });
  proc.stdout.on('data', (d) => process.stdout.write(`\x1b[${color}m[${label}]\x1b[0m ${d}`));
  proc.stderr.on('data', (d) => process.stderr.write(`\x1b[${color}m[${label}]\x1b[0m ${d}`));
  proc.on('close', (code) => console.log(`[${label}] exited with code ${code}`));
  return proc;
}

run('node', ['src/server.js'], path.join(root, 'backend'), 'API', 34);
run('npx', ['vite', '--port', '3001'], path.join(root, 'frontend'), 'UI', 32);

console.log('\x1b[1mVehicle Service App starting…\x1b[0m');
console.log('  API  → http://localhost:5000');
console.log('  UI   → http://localhost:3001');
