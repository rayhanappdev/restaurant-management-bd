const authService = require('../services/authService');
const serializers = require('../models/serializers');
const { requireAuth } = require('../middleware/auth');

module.exports = {
  register: (ctx) => ({ status: 201, body: authService.register(ctx.body) }),
  login: (ctx) => ({ status: 200, body: authService.login(ctx.body) }),
  logout: (ctx) => ({ status: 200, body: authService.logout(ctx.req) }),
  me: (ctx) => ({ status: 200, body: { user: serializers.user(requireAuth(ctx.req)) } }),
};
