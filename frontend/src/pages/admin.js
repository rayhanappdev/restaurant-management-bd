// Admin console (separate from storefront): dashboard, orders,
// reservations, reviews — menu CRUD lives in adminMenu.js.
import { api } from '../services/api.js';
import { esc, qs, on } from '../utils/dom.js';
import { taka, formatDate, formatDateTime, PAYMENT_LABELS, ORDER_STATUS_LABELS } from '../utils/format.js';
import { icon } from '../components/icons.js';
import { loading, emptyState, errorState, toast, statusBadge, stars } from '../components/ui.js';
import { barChart, progressRows } from '../components/charts.js';
import { isAdmin, getUser } from '../services/state.js';
import { adminMenuSection } from './adminMenu.js';

const SECTIONS = [
  ['dashboard', 'Dashboard', 'chart'],
  ['menu', 'Menu', 'menu'],
  ['orders', 'Orders', 'bag'],
  ['reservations', 'Reservations', 'calendar'],
  ['reviews', 'Reviews', 'star'],
];

export async function adminPage(root, params = []) {
  if (!getUser()) {
    root.innerHTML = `<div class="container section">${emptyState('Login required', 'The admin console needs an admin account.')}
      <p style="text-align:center"><a class="btn btn-primary" href="#/login">Login</a></p></div>`;
    return;
  }
  if (!isAdmin()) {
    root.innerHTML = `<div class="container section">${emptyState('Admins only', 'Your account does not have admin access.')}</div>`;
    return;
  }
  const section = SECTIONS.some(([key]) => key === params[0]) ? params[0] : 'dashboard';
  root.innerHTML = `<div class="container"><div class="console">
    <aside class="console-sidebar">
      <h2>${icon('settings', 18)} Admin console</h2>
      <nav class="console-nav">${SECTIONS.map(([key, label, iconName]) =>
        `<a href="#/admin/${key}" class="${section === key ? 'active' : ''}">${icon(iconName, 18)} ${label}</a>`).join('')}
      </nav>
      <p class="muted" style="margin-top:1rem;font-size:.88rem">Signed in as ${esc(getUser().email)}</p>
    </aside>
    <div id="console-main">${loading()}</div>
  </div></div>`;
  const main = qs('#console-main', root);
  if (section === 'dashboard') return dashboardSection(main);
  if (section === 'menu') return adminMenuSection(main);
  if (section === 'orders') return ordersSection(main);
  if (section === 'reservations') return reservationsSection(main);
  return reviewsSection(main);
}

async function dashboardSection(root) {
  try {
    const { stats } = await api.get('/api/stats/dashboard');
    const card = (label, value, hint, iconName) => `<div class="stat-card">
      <div class="stat-label">${icon(iconName, 16)} ${label}</div>
      <div class="stat-value">${value}</div><div class="stat-hint">${hint}</div></div>`;
    root.innerHTML = `
      <div class="section-head"><h2>Dashboard</h2><span class="muted">${formatDate(new Date().toISOString().slice(0, 10))}</span></div>
      <div class="stat-grid">
        ${card('Revenue today', taka(stats.revenueToday), `${stats.ordersToday} orders today`, 'chart')}
        ${card('Total revenue', taka(stats.revenueTotal), `${taka(stats.revenueDelivered)} delivered`, 'bag')}
        ${card('Pending orders', stats.pendingOrders, `${stats.ordersTotal} orders all time`, 'clock')}
        ${card('Reservations today', stats.reservationsToday, `${stats.pendingReservations} awaiting confirmation`, 'calendar')}
        ${card('Menu items', stats.menuItems, `${stats.availableItems} available now`, 'menu')}
        ${card('Avg rating', stats.avgRating ?? '—', `${stats.reviewCount} reviews · ${stats.customers} customers`, 'star')}
      </div>
      <div class="grid grid-2" style="align-items:start">
        <div class="card"><h3>Revenue — last 7 days</h3>${barChart(stats.revenueLast7Days)}</div>
        <div class="card"><h3>Popular dishes</h3>${progressRows(stats.popularDishes)}</div>
      </div>
      <div class="card" style="margin-top:1.25rem"><h3>Orders by status</h3>
        <div class="kv">${Object.entries(stats.ordersByStatus).map(([status, count]) =>
          `<span>${statusBadge(status)} <strong>${count}</strong></span>`).join('') || '<span class="muted">No orders yet.</span>'}</div>
      </div>`;
  } catch (err) { root.innerHTML = errorState(err.message); }
}

async function ordersSection(root) {
  root.innerHTML = loading('Loading orders…');
  let filter = '';
  async function load() {
    try {
      const { orders } = await api.get(`/api/orders${filter ? `?status=${filter}` : ''}`);
      root.innerHTML = `
        <div class="section-head"><h2>Orders (${orders.length})</h2>
          <select id="order-filter" aria-label="Filter by status">
            <option value="">All statuses</option>
            ${Object.entries(ORDER_STATUS_LABELS).map(([value, label]) =>
              `<option value="${value}" ${filter === value ? 'selected' : ''}>${label}</option>`).join('')}
          </select></div>
        ${orders.length ? `<div class="card table-wrap"><table>
          <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Move to</th></tr></thead>
          <tbody>${orders.map((o) => `<tr>
            <td><strong>#${o.id}</strong><div class="muted" style="font-size:.85rem">${formatDateTime(o.createdAt)}</div></td>
            <td>${esc(o.customerName)}<div class="muted" style="font-size:.85rem">${esc(o.phone)}</div></td>
            <td>${o.items.map((l) => `${esc(l.name)} × ${l.qty}`).join('<br />')}</td>
            <td><strong>${taka(o.total)}</strong></td>
            <td>${esc(PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod)}</td>
            <td>${statusBadge(o.status)}</td>
            <td><div class="row-actions">${nextStatuses(o.status).map((s) =>
              `<button class="btn ${s === 'cancelled' ? 'btn-ghost' : 'btn-primary'} btn-sm" data-status="${o.id}:${s}">${ORDER_STATUS_LABELS[s]}</button>`).join('') || '<span class="muted">—</span>'}</div></td>
          </tr>`).join('')}</tbody></table></div>`
        : emptyState('No orders here', 'Orders matching this filter will appear here.')}`;
      qs('#order-filter', root).addEventListener('change', (e) => { filter = e.target.value; load(); });
      on(root, '[data-status]', 'click', async (e) => {
        const [id, status] = e.currentTarget.dataset.status.split(':');
        try {
          await api.patch(`/api/orders/${id}/status`, { status });
          toast(`Order #${id} → ${ORDER_STATUS_LABELS[status]}`);
          load();
        } catch (err) { toast(err.message, 'error'); }
      });
    } catch (err) { root.innerHTML = errorState(err.message); }
  }
  load();
}

function nextStatuses(status) {
  return {
    pending: ['confirmed', 'cancelled'], confirmed: ['preparing', 'cancelled'],
    preparing: ['on-the-way', 'cancelled'], 'on-the-way': ['delivered'],
    delivered: [], cancelled: [],
  }[status] || [];
}

async function reservationsSection(root) {
  root.innerHTML = loading('Loading reservations…');
  async function load() {
    try {
      const { reservations } = await api.get('/api/reservations');
      root.innerHTML = `
        <div class="section-head"><h2>Reservations (${reservations.length})</h2></div>
        ${reservations.length ? `<div class="card table-wrap"><table>
          <thead><tr><th>When</th><th>Guest</th><th>Party</th><th>Note</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>${reservations.map((r) => `<tr>
            <td><strong>${formatDate(r.date)}</strong><div class="muted">${esc(r.time)}</div></td>
            <td>${esc(r.name)}<div class="muted" style="font-size:.85rem">${esc(r.phone)}</div></td>
            <td>${r.guests} guests · ${r.tableSize}-seat</td>
            <td>${esc(r.note || '—')}</td>
            <td>${statusBadge(r.status)}</td>
            <td><div class="row-actions">
              ${r.status === 'pending' ? `<button class="btn btn-primary btn-sm" data-res="${r.id}:confirmed">Confirm</button>` : ''}
              ${r.status === 'confirmed' ? `<button class="btn btn-primary btn-sm" data-res="${r.id}:completed">Complete</button>` : ''}
              ${['pending', 'confirmed'].includes(r.status) ? `<button class="btn btn-ghost btn-sm" data-res="${r.id}:cancelled">Cancel</button>` : ''}
            </div></td></tr>`).join('')}</tbody></table></div>`
        : emptyState('No reservations yet')}`;
      on(root, '[data-res]', 'click', async (e) => {
        const [id, status] = e.currentTarget.dataset.res.split(':');
        try {
          await api.patch(`/api/reservations/${id}/status`, { status });
          toast(`Reservation ${status}`);
          load();
        } catch (err) { toast(err.message, 'error'); }
      });
    } catch (err) { root.innerHTML = errorState(err.message); }
  }
  load();
}

async function reviewsSection(root) {
  root.innerHTML = loading('Loading reviews…');
  async function load() {
    try {
      const data = await api.get('/api/reviews');
      root.innerHTML = `
        <div class="section-head"><h2>Reviews (${data.count})</h2>
          <span class="muted">Average ${data.average ?? '—'}</span></div>
        ${data.reviews.length ? `<div class="grid grid-2">${data.reviews.map((r) => `
          <article class="card review-card">${stars(r.rating)}
            <p>“${esc(r.comment)}”</p>
            <p class="muted"><strong>${esc(r.userName)}</strong>${r.itemName ? ` · ${esc(r.itemName)}` : ' · Restaurant'} · ${formatDateTime(r.createdAt)}</p>
            <div><button class="btn btn-ghost btn-sm" data-delete-review="${r.id}">${icon('trash', 14)} Delete</button></div>
          </article>`).join('')}</div>` : emptyState('No reviews yet')}`;
      on(root, '[data-delete-review]', 'click', async (e) => {
        if (!confirm('Delete this review?')) return;
        try {
          await api.delete(`/api/reviews/${e.currentTarget.dataset.deleteReview}`);
          toast('Review deleted');
          load();
        } catch (err) { toast(err.message, 'error'); }
      });
    } catch (err) { root.innerHTML = errorState(err.message); }
  }
  load();
}
