const { test, before, after } = require('node:test');
const assert = require('node:assert');
const server = require('../src/server');

let base;
before(async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://localhost:${server.address().port}`;
});
after(() => server.close());

const post = (path, body, headers = {}) =>
  fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });

test('la API exige sesión iniciada', async () => {
  assert.strictEqual((await fetch(base + '/expenses')).status, 401);
  assert.strictEqual((await fetch(base + '/summary')).status, 401);
});

test('la página principal redirige al login sin sesión', async () => {
  const res = await fetch(base + '/', { redirect: 'manual' });
  assert.strictEqual(res.status, 302);
  assert.strictEqual(res.headers.get('location'), '/login.html');
});

test('login válido entrega cookie y permite usar la API', async () => {
  const res = await post('/login', { username: 'admin', password: 'Admin123*' });
  assert.strictEqual(res.status, 200);
  const cookie = res.headers.get('set-cookie').split(';')[0];
  assert.strictEqual((await fetch(base + '/expenses', { headers: { Cookie: cookie } })).status, 200);
});

test('rechaza credenciales incorrectas, vacías o con usuario demasiado largo', async () => {
  assert.strictEqual((await post('/login', { username: 'admin', password: 'mala' })).status, 401);
  assert.strictEqual((await post('/login', { username: '', password: '' })).status, 400);
  assert.strictEqual((await post('/login', { username: 'a'.repeat(21), password: 'x' })).status, 400);
});
