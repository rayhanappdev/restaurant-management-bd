// Registration, login and session management.
const store = require('../models/store');
const { nextId } = require('../models/store');
const env = require('../config/env');
const { hashPassword, verifyPassword, newToken } = require('../utils/security');
const { requireString, requireEmail, optionalString } = require('../utils/validate');
const { badRequest, unauthorized, conflict } = require('../utils/errors');
const serializers = require('../models/serializers');

function issueSession(user) {
  const token = newToken();
  store.sessions.set(token, { userId: user.id, expiresAt: Date.now() + env.sessionTtlMs });
  return token;
}

function register(body = {}) {
  const name = requireString(body.name, 'Name', { min: 2, max: 80 });
  const email = requireEmail(body.email);
  const password = requireString(body.password, 'Password', { min: 6, max: 128 });
  const phone = optionalString(body.phone, 'Phone', 20);
  if (store.users.some((u) => u.email === email)) throw conflict('An account with this email already exists');
  // Self-registration is always a customer; admins are seeded/managed server-side.
  const user = {
    id: nextId('user'), name, email, phone, role: 'customer',
    passwordHash: hashPassword(password), createdAt: new Date().toISOString(),
  };
  store.users.push(user);
  return { token: issueSession(user), user: serializers.user(user) };
}

function login(body = {}) {
  const email = requireEmail(body.email);
  const password = requireString(body.password, 'Password', { max: 128 });
  const user = store.users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw unauthorized('Invalid email or password');
  }
  return { token: issueSession(user), user: serializers.user(user) };
}

function logout(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) store.sessions.delete(header.slice(7));
  return { ok: true };
}

module.exports = { register, login, logout };
