// Online orders: cart checkout, totals, status flow and tracking history.
const store = require('../models/store');
const { nextId } = require('../models/store');
const C = require('../config/constants');
const { requireString, optionalString, requireInt, requireOneOf } = require('../utils/validate');
const { badRequest, notFound, forbidden } = require('../utils/errors');
const menuService = require('./menuService');

function computeTotals(items) {
  const subtotal = items.reduce((s, l) => s + l.lineTotal, 0);
  const deliveryFee = subtotal >= C.FREE_DELIVERY_FROM ? 0 : C.DELIVERY_FEE;
  const vat = Math.round(subtotal * C.VAT_RATE);
  return { subtotal, deliveryFee, vat, total: subtotal + deliveryFee + vat };
}

function createOrder(user, body = {}) {
  if (!Array.isArray(body.items) || !body.items.length) throw badRequest('Your cart is empty');
  const merged = new Map();
  for (const line of body.items) {
    const qty = requireInt(line.qty, 'Quantity', { min: 1, max: C.MAX_CART_QTY });
    const id = requireInt(line.menuItemId, 'Menu item');
    merged.set(id, (merged.get(id) || 0) + qty);
  }
  const items = [...merged.entries()].map(([menuItemId, qty]) => {
    if (qty > C.MAX_CART_QTY) throw badRequest('Quantity per dish is too large');
    const dish = menuService.findItem(menuItemId);
    if (!dish.available) throw badRequest(`${dish.name} is currently unavailable`);
    return { menuItemId, name: dish.name, price: dish.price, qty, lineTotal: dish.price * qty };
  });
  const paymentMethod = requireOneOf(body.paymentMethod || 'cod', C.PAYMENT_METHODS, 'Payment method');
  const address = requireString(body.address, 'Delivery address', { min: 8, max: 300 });
  const phone = requireString(body.phone || user.phone, 'Phone', { min: 6, max: 20 });
  const now = new Date().toISOString();
  const order = {
    id: nextId('order'), userId: user.id, items, ...computeTotals(items),
    paymentMethod, address, phone, note: optionalString(body.note, 'Note', 300),
    status: 'pending', history: [{ status: 'pending', at: now }],
    createdAt: now, updatedAt: now,
  };
  store.orders.push(order);
  return order;
}

function findOrder(id) {
  const order = store.orders.find((o) => o.id === Number(id));
  if (!order) throw notFound('Order not found');
  return order;
}

function withCustomer(order) {
  const u = store.users.find((x) => x.id === order.userId);
  return { ...order, customerName: u ? u.name : 'Guest', customerEmail: u ? u.email : '' };
}

function listMine(user) {
  return store.orders.filter((o) => o.userId === user.id)
    .sort((a, b) => b.id - a.id).map(withCustomer);
}

function listAll(query = {}) {
  let list = [...store.orders];
  if (query.status) list = list.filter((o) => o.status === query.status);
  return list.sort((a, b) => b.id - a.id).map(withCustomer);
}

function getOrder(user, id) {
  const order = findOrder(id);
  if (user.role !== 'admin' && order.userId !== user.id) throw forbidden('This is not your order');
  return withCustomer(order);
}

function updateStatus(id, status) {
  const order = findOrder(id);
  if (!C.ORDER_STATUSES.includes(status)) throw badRequest('Invalid order status');
  const allowed = C.ORDER_FLOW[order.status] || [];
  if (!allowed.includes(status)) {
    throw badRequest(`Order cannot move from ${order.status} to ${status}`);
  }
  order.status = status;
  order.updatedAt = new Date().toISOString();
  order.history.push({ status, at: order.updatedAt });
  return withCustomer(order);
}

function cancelOrder(user, id) {
  const order = findOrder(id);
  if (user.role !== 'admin' && order.userId !== user.id) throw forbidden('This is not your order');
  if (order.status !== 'pending' && user.role !== 'admin') {
    throw badRequest('Only pending orders can be cancelled online — please call us');
  }
  return updateStatus(id, 'cancelled');
}

module.exports = { createOrder, listMine, listAll, getOrder, updateStatus, cancelOrder, computeTotals };
