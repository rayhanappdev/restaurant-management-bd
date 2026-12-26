const { test } = require('node:test');
const assert = require('node:assert/strict');
const { fresh } = require('./helpers');
const orders = require('../src/services/orderService');
const menu = require('../src/services/menuService');

const checkout = (customer, items, extra = {}) => orders.createOrder(customer, {
  items, paymentMethod: 'bkash', address: 'House 1, Road 2, Banani, Dhaka', phone: '01711111111', ...extra,
});

test('checkout computes subtotal, delivery fee, VAT and total', () => {
  const { customer } = fresh();
  const order = checkout(customer, [{ menuItemId: 1, qty: 1 }]); // Kacchi 420
  assert.equal(order.subtotal, 420);
  assert.equal(order.deliveryFee, 60);
  assert.equal(order.vat, 21);
  assert.equal(order.total, 501);
  assert.equal(order.status, 'pending');
  assert.equal(order.history.length, 1);
});

test('free delivery from 1000 BDT and duplicate lines merge', () => {
  const { customer } = fresh();
  const order = checkout(customer, [{ menuItemId: 1, qty: 2 }, { menuItemId: 1, qty: 1 }]);
  assert.equal(order.items.length, 1);
  assert.equal(order.items[0].qty, 3);
  assert.equal(order.deliveryFee, 0);
});

test('checkout validation: empty cart, bad payment, short address, unavailable dish', () => {
  const { customer } = fresh();
  assert.throws(() => checkout(customer, []), /cart is empty/);
  assert.throws(() => checkout(customer, [{ menuItemId: 1, qty: 1 }], { paymentMethod: 'card' }), /Payment method/);
  assert.throws(() => checkout(customer, [{ menuItemId: 1, qty: 1 }], { address: 'Dhaka' }), /Delivery address/);
  menu.updateItem(2, { available: false });
  assert.throws(() => checkout(customer, [{ menuItemId: 2, qty: 1 }]), /unavailable/);
});

test('order status flow follows the allowed transitions', () => {
  const { customer } = fresh();
  const order = checkout(customer, [{ menuItemId: 13, qty: 2 }]);
  assert.throws(() => orders.updateStatus(order.id, 'delivered'), /cannot move/);
  for (const status of ['confirmed', 'preparing', 'on-the-way', 'delivered']) {
    assert.equal(orders.updateStatus(order.id, status).status, status);
  }
  assert.equal(orders.getOrder(customer, order.id).history.length, 5);
  assert.throws(() => orders.updateStatus(order.id, 'cancelled'), /cannot move/);
});

test('customers only see and cancel their own pending orders', () => {
  const { customer, other } = fresh();
  const order = checkout(customer, [{ menuItemId: 14, qty: 1 }]);
  assert.throws(() => orders.getOrder(other, order.id), /not your order/);
  orders.updateStatus(order.id, 'confirmed');
  assert.throws(() => orders.cancelOrder(customer, order.id), /Only pending/);
  const second = checkout(customer, [{ menuItemId: 14, qty: 1 }]);
  assert.equal(orders.cancelOrder(customer, second.id).status, 'cancelled');
});

test('my orders and admin list include customer info', () => {
  const { customer } = fresh();
  checkout(customer, [{ menuItemId: 20, qty: 2 }]);
  assert.ok(orders.listMine(customer).length >= 3);
  assert.ok(orders.listAll({ status: 'pending' }).every((o) => o.status === 'pending'));
  assert.ok(orders.listAll({})[0].customerName);
});
