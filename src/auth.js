// Autenticación simple basada en cookie de sesión (en memoria).
const crypto = require('node:crypto');

const USER = process.env.APP_USER || 'admin';
const PASSWORD = process.env.APP_PASSWORD || 'Admin123*';
const MAX_USER_LENGTH = 20;
const sessions = new Set();

function getToken(req) {
  const header = req.headers.cookie || '';
  const match = header.split(';').map((p) => p.trim()).find((p) => p.startsWith('session='));
  return match ? match.slice('session='.length) : null;
}

module.exports = {
  MAX_USER_LENGTH,
  login(username, password) {
    if (username !== USER || password !== PASSWORD) return null;
    const token = crypto.randomBytes(24).toString('hex');
    sessions.add(token);
    return token;
  },
  logout(req) {
    const token = getToken(req);
    if (token) sessions.delete(token);
  },
  isAuthenticated(req) {
    const token = getToken(req);
    return Boolean(token && sessions.has(token));
  },
};
