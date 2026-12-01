// Levanta el servidor de la aplicación (con datos vacíos) para cada historia de usuario.
const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');

function findAvailablePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once('error', reject);
    probe.listen(0, () => {
      const { port } = probe.address();
      probe.close((error) => error ? reject(error) : resolve(port));
    });
  });
}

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
  const selectedPort = port === undefined ? await findAvailablePort() : port;
  const child = spawn(process.execPath, ['src/server.js'], {
    cwd: root,
    env: { ...process.env, PORT: String(selectedPort) },
    stdio: 'ignore',
  });
  const base = `http://localhost:${selectedPort}`;
  await waitUntilReady(base);
  return { base, stop: () => child.kill() };
}

module.exports = { startServer };
