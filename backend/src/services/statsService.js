// Admin dashboard statistics and chart data.
const store = require('../models/store');
const { todayStr, toDateStr } = require('../utils/dates');

function dashboard() {
  const today = todayStr();
  const active = store.orders.filter((o) => o.status !== 'cancelled');
  const delivered = store.orders.filter((o) => o.status === 'delivered');
  const ordersToday = store.orders.filter((o) => o.createdAt.slice(0, 10) === today);
  const reservationsToday = store.reservations.filter((r) => r.date === today && r.status !== 'cancelled');

  const dishCounts = new Map();
  for (const order of active) {
    for (const line of order.items) {
      const cur = dishCounts.get(line.menuItemId) || { menuItemId: line.menuItemId, name: line.name, qty: 0, revenue: 0 };
      cur.qty += line.qty;
      cur.revenue += line.lineTotal;
      dishCounts.set(line.menuItemId, cur);
    }
  }
  const popularDishes = [...dishCounts.values()].sort((a, b) => b.qty - a.qty).slice(0, 6);

  const revenueLast7Days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = toDateStr(d);
    const dayOrders = active.filter((o) => o.createdAt.slice(0, 10) === key);
    revenueLast7Days.push({
      date: key,
      label: d.toLocaleDateString('en-GB', { weekday: 'short' }),
      revenue: dayOrders.reduce((s, o) => s + o.total, 0),
      orders: dayOrders.length,
    });
  }

  const ordersByStatus = {};
  for (const o of store.orders) ordersByStatus[o.status] = (ordersByStatus[o.status] || 0) + 1;

  const avgRating = store.reviews.length
    ? Math.round((store.reviews.reduce((s, r) => s + r.rating, 0) / store.reviews.length) * 10) / 10
    : null;

  return {
    revenueTotal: active.reduce((s, o) => s + o.total, 0),
    revenueDelivered: delivered.reduce((s, o) => s + o.total, 0),
    revenueToday: ordersToday.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0),
    ordersToday: ordersToday.length,
    ordersTotal: store.orders.length,
    pendingOrders: store.orders.filter((o) => o.status === 'pending').length,
    reservationsToday: reservationsToday.length,
    pendingReservations: store.reservations.filter((r) => r.status === 'pending').length,
    menuItems: store.menuItems.length,
    availableItems: store.menuItems.filter((i) => i.available).length,
    customers: store.users.filter((u) => u.role === 'customer').length,
    avgRating,
    reviewCount: store.reviews.length,
    popularDishes,
    revenueLast7Days,
    ordersByStatus,
  };
}

module.exports = { dashboard };
