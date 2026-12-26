const service = require('../services/orderService');
const { requireAuth, requireAdmin } = require('../middleware/auth');

module.exports = {
  create: (ctx) => ({ status: 201, body: { order: service.createOrder(requireAuth(ctx.req), ctx.body) } }),
  mine: (ctx) => ({ status: 200, body: { orders: service.listMine(requireAuth(ctx.req)) } }),
  all: (ctx) => { requireAdmin(ctx.req); return { status: 200, body: { orders: service.listAll(ctx.query) } }; },
  get: (ctx) => ({ status: 200, body: { order: service.getOrder(requireAuth(ctx.req), ctx.params.id) } }),
  updateStatus: (ctx) => { requireAdmin(ctx.req); return { status: 200, body: { order: service.updateStatus(ctx.params.id, ctx.body.status) } }; },
  cancel: (ctx) => ({ status: 200, body: { order: service.cancelOrder(requireAuth(ctx.req), ctx.params.id) } }),
};
