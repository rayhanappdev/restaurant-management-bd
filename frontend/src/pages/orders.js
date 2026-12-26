// My orders with status tracking timeline and cancellation.
import { api } from '../services/api.js';
import { esc, on } from '../utils/dom.js';
import { taka, formatDateTime, PAYMENT_LABELS } from '../utils/format.js';
import { icon } from '../components/icons.js';
import { loading, emptyState, errorState, toast, statusBadge } from '../components/ui.js';
import { getUser } from '../services/state.js';

const FLOW = ['pending', 'confirmed', 'preparing', 'on-the-way', 'delivered'];
const FLOW_LABELS = { pending: 'Order placed', confirmed: 'Confirmed by restaurant', preparing: 'Kitchen is preparing', 'on-the-way': 'Rider is on the way', delivered: 'Delivered' };

function timeline(order) {
  if (order.status === 'cancelled') return '<p class="muted">This order was cancelled.</p>';
  const current = FLOW.indexOf(order.status);
  const at = (status) => {
    const entry = order.history.find((h) => h.status === status);
    return entry ? formatDateTime(entry.at) : '';
  };
  return `<div class="timeline">${FLOW.map((status, i) => `
    <div class="timeline-step ${i < current ? 'done' : i === current ? 'current' : ''}">
      <span class="timeline-dot">${i <= current ? icon('check', 13) : ''}</span>
      <div><strong>${FLOW_LABELS[status]}</strong>
      ${at(status) ? `<div class="muted" style="font-size:.85rem">${at(status)}</div>` : ''}</div>
    </div>`).join('')}</div>`;
}

export async function ordersPage(root) {
  if (!getUser()) {
    root.innerHTML = `<div class="container section">${emptyState('Login to see your orders')}
      <p style="text-align:center"><a class="btn btn-primary" href="#/login">Login</a></p></div>`;
    return;
  }
  root.innerHTML = `<div class="container section">
    <p class="eyebrow">Track your food</p><h1>My orders</h1>
    <div id="orders-area">${loading('Loading orders…')}</div></div>`;
  const area = root.querySelector('#orders-area');

  async function load() {
    try {
      const { orders } = await api.get('/api/orders/mine');
      area.innerHTML = orders.length ? `<div class="grid" style="gap:1.25rem">${orders.map((o) => `
        <article class="card order-card">
          <div class="order-head">
            <strong>Order #${o.id}</strong><span class="muted">${formatDateTime(o.createdAt)}</span>
            ${statusBadge(o.status)}<strong>${taka(o.total)}</strong>
          </div>
          <div class="order-lines">${o.items.map((l) => `${esc(l.name)} × ${l.qty}`).join(' · ')}</div>
          <div class="kv">
            <span><strong>Payment:</strong> ${esc(PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod)}</span>
            <span><strong>Deliver to:</strong> ${esc(o.address)}</span>
            ${o.note ? `<span><strong>Note:</strong> ${esc(o.note)}</span>` : ''}
          </div>
          ${timeline(o)}
          ${o.status === 'pending' ? `<div><button class="btn btn-ghost btn-sm" data-cancel="${o.id}">Cancel order</button></div>` : ''}
        </article>`).join('')}</div>`
        : `${emptyState('No orders yet', 'Your delicious history will appear here.')}
           <p style="text-align:center"><a class="btn btn-primary" href="#/menu">Order now</a></p>`;
      on(area, '[data-cancel]', 'click', async (e) => {
        try {
          await api.post(`/api/orders/${e.currentTarget.dataset.cancel}/cancel`);
          toast('Order cancelled');
          load();
        } catch (err) { toast(err.message, 'error'); }
      });
    } catch (err) {
      area.innerHTML = errorState(err.message);
    }
  }
  load();
}
