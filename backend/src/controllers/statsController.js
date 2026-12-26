const service = require('../services/statsService');
const { requireAdmin } = require('../middleware/auth');

module.exports = {
  dashboard: (ctx) => { requireAdmin(ctx.req); return { status: 200, body: { stats: service.dashboard() } }; },
};
