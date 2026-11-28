// POST /login -> inicia sesión y entrega la cookie de sesión
const auth = require('../auth');

module.exports = {
  method: 'POST',
  path: /^\/login$/,
  handle({ res, send, body }) {
    const { username, password } = body;
    if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
      return send(res, 400, { error: 'Ingresa usuario y contraseña.' });
    }
    if (username.length > auth.MAX_USER_LENGTH) {
      return send(res, 400, { error: `El usuario no puede superar los ${auth.MAX_USER_LENGTH} caracteres.` });
    }
    const token = auth.login(username, password);
    if (!token) return send(res, 401, { error: 'Usuario o contraseña incorrectos.' });
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Set-Cookie': `session=${token}; HttpOnly; Path=/; SameSite=Strict`,
    });
    res.end(JSON.stringify({ ok: true }));
  },
};
