const { test } = require('node:test');
const assert = require('node:assert/strict');
const { fresh } = require('./helpers');
const reviews = require('../src/services/reviewService');
const stats = require('../src/services/statsService');
const orders = require('../src/services/orderService');

test('reviews list with average rating', () => {
  fresh();
  const res = reviews.listReviews({});
  assert.equal(res.count, 4);
  assert.equal(res.average, 4.5);
  assert.equal(reviews.listReviews({ menuItemId: 1 }).count, 1);
});

test('customer can review a dish; validation applies', () => {
  const { customer } = fresh();
  const review = reviews.createReview(customer, { menuItemId: 2, rating: 5, comment: 'Tehari was superb' });
  assert.equal(review.itemName, 'Chicken Tehari');
  assert.throws(() => reviews.createReview(customer, { rating: 6, comment: 'Too many stars' }), /Rating/);
  assert.throws(() => reviews.createReview(customer, { rating: 5, comment: 'x' }), /Review/);
  assert.throws(() => reviews.createReview(customer, { menuItemId: 999, rating: 5, comment: 'Ghost dish review' }), /not found/);
});

test('only owner or admin can delete a review', () => {
  const { customer, other, admin } = fresh();
  const review = reviews.createReview(customer, { rating: 4, comment: 'Nice ambience overall' });
  assert.throws(() => reviews.deleteReview(other, review.id), /not your review/);
  assert.equal(reviews.deleteReview(admin, review.id).ok, true);
});

test('dashboard stats reflect seeded data', () => {
  fresh();
  const s = stats.dashboard();
  assert.equal(s.menuItems, 24);
  assert.equal(s.ordersTotal, 5);
  assert.ok(s.revenueTotal > 0);
  assert.ok(s.ordersToday >= 3);
  assert.ok(s.reservationsToday >= 1);
  assert.equal(s.revenueLast7Days.length, 7);
  assert.ok(s.popularDishes.length > 0);
  assert.equal(s.avgRating, 4.5);
});

test('dashboard revenue grows after a new order', () => {
  const { customer } = fresh();
  const before = stats.dashboard().revenueTotal;
  orders.createOrder(customer, {
    items: [{ menuItemId: 1, qty: 2 }], paymentMethod: 'cod',
    address: 'House 9, Road 3, Uttara, Dhaka', phone: '01711111111',
  });
  assert.ok(stats.dashboard().revenueTotal > before);
});
