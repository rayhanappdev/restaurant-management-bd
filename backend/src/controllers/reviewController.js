const service = require('../services/reviewService');
const { requireAuth } = require('../middleware/auth');

module.exports = {
  list: (ctx) => ({ status: 200, body: service.listReviews(ctx.query) }),
  create: (ctx) => ({ status: 201, body: { review: service.createReview(requireAuth(ctx.req), ctx.body) } }),
  remove: (ctx) => ({ status: 200, body: service.deleteReview(requireAuth(ctx.req), ctx.params.id) }),
};
