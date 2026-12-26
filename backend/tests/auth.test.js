const { test } = require('node:test');
const assert = require('node:assert/strict');
const { fresh } = require('./helpers');
const auth = require('../src/services/authService');
const { hashPassword, verifyPassword } = require('../src/utils/security');

test('password hashing verifies and rejects wrong passwords', () => {
  const stored = hashPassword('secret123');
  assert.equal(verifyPassword('secret123', stored), true);
  assert.equal(verifyPassword('wrong', stored), false);
  assert.ok(!stored.includes('secret123'));
});

test('demo admin can log in and gets a token', () => {
  fresh();
  const res = auth.login({ email: 'admin@khabarghor.bd', password: 'demo1234' });
  assert.equal(res.user.role, 'admin');
  assert.ok(res.token.length >= 32);
  assert.equal(res.user.passwordHash, undefined);
});

test('login rejects wrong password and unknown email', () => {
  fresh();
  assert.throws(() => auth.login({ email: 'admin@khabarghor.bd', password: 'nope123' }), /Invalid/);
  assert.throws(() => auth.login({ email: 'ghost@example.com', password: 'demo1234' }), /Invalid/);
});

test('register creates a customer (never admin) and rejects duplicates', () => {
  fresh();
  const res = auth.register({ name: 'New User', email: 'new@example.com', password: 'pass1234', role: 'admin' });
  assert.equal(res.user.role, 'customer');
  assert.throws(() => auth.register({ name: 'Dup', email: 'new@example.com', password: 'pass1234' }), /already exists/);
});

test('register validates email and password length', () => {
  fresh();
  assert.throws(() => auth.register({ name: 'X User', email: 'not-an-email', password: 'pass1234' }), /valid email/);
  assert.throws(() => auth.register({ name: 'X User', email: 'x@example.com', password: '123' }), /Password/);
});
