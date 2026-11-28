// Levanta el servidor de la aplicación (con datos vacíos) para cada historia de usuario.
const { spawn } = require('node:child_process');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');

async function waitUntilReady(base, attempts = 50) {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(`${base}/login.html`);
      if (res.ok) return;
    } catch { /* el servidor aún no responde */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`El servidor no respondió en ${base}`);
}

async function startServer(port) {
  const child = spawn(process.execPath, ['src/server.js'], {
    cwd: root,
    env: { ...process.env, PORT: String(port) },
    stdio: 'ignore',
  });
  const base = `http://localhost:${port}`;
  await waitUntilReady(base);
  return { base, stop: () => child.kill() };
}

module.exports = { startServer };
