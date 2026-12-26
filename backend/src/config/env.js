// Environment configuration with safe demo defaults (no secrets in code).
const env = {
  port: Number(process.env.PORT || 4173),
  host: process.env.HOST || '127.0.0.1',
  sessionTtlMs: Number(process.env.SESSION_TTL_HOURS || 72) * 60 * 60 * 1000,
  demoPassword: process.env.DEMO_PASSWORD || 'demo1234',
};
module.exports = env;
