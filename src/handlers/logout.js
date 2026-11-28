// POST /logout -> cierra la sesión
const auth = require('../auth');

module.exports = {
  method: 'POST',
  path: /^\/logout$/,
  handle({ req, res, send }) {
    auth.logout(req);
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Set-Cookie': 'session=; HttpOnly; Path=/; Max-Age=0',
    });
    res.end(JSON.stringify({ ok: true }));
  },
};
