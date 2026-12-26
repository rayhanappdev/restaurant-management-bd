const service = require('../services/reservationService');
const { requireAuth, requireAdmin } = require('../middleware/auth');

module.exports = {
  create: (ctx) => ({ status: 201, body: { reservation: service.createReservation(requireAuth(ctx.req), ctx.body) } }),
  mine: (ctx) => ({ status: 200, body: { reservations: service.listMine(requireAuth(ctx.req)) } }),
  all: (ctx) => { requireAdmin(ctx.req); return { status: 200, body: { reservations: service.listAll(ctx.query) } }; },
  availability: (ctx) => ({ status: 200, body: { tables: service.availability(ctx.query) } }),
  cancel: (ctx) => ({ status: 200, body: { reservation: service.cancelReservation(requireAuth(ctx.req), ctx.params.id) } }),
  updateStatus: (ctx) => { requireAdmin(ctx.req); return { status: 200, body: { reservation: service.updateStatus(ctx.params.id, ctx.body.status) } }; },
};
