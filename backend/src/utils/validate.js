// Input validation helpers shared by services.
const { badRequest } = require('./errors');

function requireString(value, field, { min = 1, max = 300 } = {}) {
  if (typeof value !== 'string' || value.trim().length < min) {
    throw badRequest(`${field} is required`);
  }
  if (value.trim().length > max) throw badRequest(`${field} is too long`);
  return value.trim();
}

function optionalString(value, field, max = 1000) {
  if (value === undefined || value === null || value === '') return '';
  if (typeof value !== 'string') throw badRequest(`${field} must be text`);
  if (value.length > max) throw badRequest(`${field} is too long`);
  return value.trim();
}

function requireEmail(value) {
  const email = requireString(value, 'Email', { max: 160 }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw badRequest('Enter a valid email address');
  return email;
}

function requireNumber(value, field, { min = -Infinity, max = Infinity } = {}) {
  const num = Number(value);
  if (!Number.isFinite(num)) throw badRequest(`${field} must be a number`);
  if (num < min) throw badRequest(`${field} must be at least ${min}`);
  if (num > max) throw badRequest(`${field} must be at most ${max}`);
  return num;
}

function requireInt(value, field, opts = {}) {
  const num = requireNumber(value, field, opts);
  if (!Number.isInteger(num)) throw badRequest(`${field} must be a whole number`);
  return num;
}

function requireOneOf(value, allowed, field) {
  if (!allowed.includes(value)) throw badRequest(`${field} must be one of: ${allowed.join(', ')}`);
  return value;
}

module.exports = { requireString, optionalString, requireEmail, requireNumber, requireInt, requireOneOf };
