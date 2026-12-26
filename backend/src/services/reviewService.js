// Customer reviews for dishes or the restaurant as a whole.
const store = require('../models/store');
const { nextId } = require('../models/store');
const { requireString, requireInt } = require('../utils/validate');
const { notFound, forbidden } = require('../utils/errors');
const serializers = require('../models/serializers');
const menuService = require('./menuService');

function serialize(r) {
  const u = store.users.find((x) => x.id === r.userId);
  const item = r.menuItemId ? store.menuItems.find((i) => i.id === r.menuItemId) : null;
  return serializers.review(r, u ? u.name : 'Guest', item ? item.name : null);
}

function listReviews(query = {}) {
  let list = [...store.reviews];
  if (query.menuItemId) list = list.filter((r) => r.menuItemId === Number(query.menuItemId));
  const reviews = list.sort((a, b) => b.id - a.id).map(serialize);
  const average = list.length
    ? Math.round((list.reduce((s, r) => s + r.rating, 0) / list.length) * 10) / 10
    : null;
  return { reviews, average, count: list.length };
}

function createReview(user, body = {}) {
  const rating = requireInt(body.rating, 'Rating', { min: 1, max: 5 });
  const comment = requireString(body.comment, 'Review', { min: 3, max: 600 });
  let menuItemId = null;
  if (body.menuItemId) menuItemId = menuService.findItem(body.menuItemId).id;
  const review = {
    id: nextId('review'), userId: user.id, menuItemId, rating, comment,
    createdAt: new Date().toISOString(),
  };
  store.reviews.push(review);
  return serialize(review);
}

function deleteReview(user, id) {
  const review = store.reviews.find((r) => r.id === Number(id));
  if (!review) throw notFound('Review not found');
  if (user.role !== 'admin' && review.userId !== user.id) throw forbidden('This is not your review');
  store.reviews = store.reviews.filter((r) => r.id !== review.id);
  return { ok: true, deletedId: review.id };
}

module.exports = { listReviews, createReview, deleteReview };
