// Bearer-token authentication + role guards.
const store = require('../models/store');
const { unauthorized, forbidden } = require('../utils/errors');

function authenticate(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return null;
  const session = store.sessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    if (session) store.sessions.delete(token);
    return null;
  }
  return store.users.find((u) => u.id === session.userId) || null;
}

function requireAuth(req) {
  const user = authenticate(req);
  if (!user) throw unauthorized();
  return user;
}

function requireAdmin(req) {
  const user = requireAuth(req);
  if (user.role !== 'admin') throw forbidden();
  return user;
}

module.exports = { authenticate, requireAuth, requireAdmin };
