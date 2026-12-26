// Shared UI pieces: toasts, badges, dish cards, empty/loading/error states.
import { esc } from '../utils/dom.js';
import { taka, ORDER_STATUS_LABELS } from '../utils/format.js';
import { icon } from './icons.js';

export function toast(message, type = 'success') {
  const root = document.getElementById('toast-root');
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `${icon(type === 'error' ? 'x' : 'check', 16)}<span>${esc(message)}</span>`;
  root.appendChild(el);
  setTimeout(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, 3400);
}

export function loading(label = 'Loading…') {
  return `<div class="state"><div class="spinner"></div><p>${esc(label)}</p></div>`;
}
export function emptyState(title, hint = '') {
  return `<div class="state">${icon('bowl', 44)}<h3>${esc(title)}</h3>${hint ? `<p>${esc(hint)}</p>` : ''}</div>`;
}
export function errorState(message) {
  return `<div class="state state-error">${icon('x', 40)}<h3>Something went wrong</h3><p>${esc(message)}</p></div>`;
}

export function statusBadge(status) {
  return `<span class="badge badge-${esc(status)}">${esc(ORDER_STATUS_LABELS[status] || status)}</span>`;
}

const GRADIENTS = [
  'linear-gradient(135deg,#f59e0b,#dc2626)', 'linear-gradient(135deg,#16a34a,#065f46)',
  'linear-gradient(135deg,#ea580c,#9a3412)', 'linear-gradient(135deg,#b45309,#78350f)',
  'linear-gradient(135deg,#0f766e,#134e4a)', 'linear-gradient(135deg,#be185d,#831843)',
];

export function dishVisual(item, big = false) {
  const gradient = GRADIENTS[item.id % GRADIENTS.length];
  return `<div class="dish-visual ${big ? 'dish-visual-big' : ''}" style="background:${gradient}">
    ${icon('bowl', big ? 84 : 56)}
    ${item.popular ? '<span class="dish-flag">Popular</span>' : ''}
    ${!item.available ? '<span class="dish-flag dish-flag-off">Unavailable</span>' : ''}
  </div>`;
}

export function dishCard(item) {
  return `<article class="dish-card">
    ${dishVisual(item)}
    <div class="dish-body">
      <div class="dish-top"><h3>${esc(item.name)}</h3><strong class="price">${taka(item.price)}</strong></div>
      <p class="dish-desc">${esc(item.description)}</p>
      <div class="dish-meta">
        ${item.veg ? `<span class="tag tag-veg">${icon('leaf', 13)} Veg</span>` : ''}
        ${item.spicy ? `<span class="tag tag-spicy">${icon('flame', 13)} Spicy</span>` : ''}
        <span class="tag">${icon('clock', 13)} ${item.prepMinutes} min</span>
        ${item.rating ? `<span class="tag tag-star">${icon('star', 13)} ${item.rating} (${item.reviewCount})</span>` : ''}
      </div>
      <button class="btn btn-primary btn-block" data-add="${item.id}" ${item.available ? '' : 'disabled'}>
        ${icon('cart', 16)} ${item.available ? 'Add to cart' : 'Unavailable'}
      </button>
    </div>
  </article>`;
}

export function stars(rating) {
  return `<span class="stars">${[1, 2, 3, 4, 5].map((n) =>
    `<span class="${n <= rating ? 'star-on' : 'star-off'}">${icon('star', 15)}</span>`).join('')}</span>`;
}
