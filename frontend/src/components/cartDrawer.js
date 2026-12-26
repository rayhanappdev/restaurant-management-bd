// Slide-in cart drawer with quantity controls and totals preview.
import { esc, on } from '../utils/dom.js';
import { taka } from '../utils/format.js';
import { icon } from './icons.js';
import { emptyState } from './ui.js';
import { getCart, setCartQty, cartSubtotal } from '../services/state.js';

let open = false;
export function toggleCart(force) {
  open = force !== undefined ? force : !open;
  renderCartDrawer();
}
export function isCartOpen() { return open; }

export function renderCartDrawer() {
  let root = document.getElementById('cart-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'cart-root';
    document.body.appendChild(root);
  }
  const cart = getCart();
  const subtotal = cartSubtotal();
  const delivery = subtotal === 0 || subtotal >= 1000 ? 0 : 60;
  const vat = Math.round(subtotal * 0.05);
  root.innerHTML = `
    <div class="drawer-backdrop ${open ? 'show' : ''}" data-close-cart></div>
    <aside class="drawer ${open ? 'show' : ''}" aria-label="Shopping cart">
      <div class="drawer-head"><h2>${icon('cart')} Your cart</h2>
        <button class="icon-btn" data-close-cart aria-label="Close cart">${icon('x')}</button></div>
      <div class="drawer-body">
        ${cart.length ? cart.map((line) => `
          <div class="cart-line">
            <div class="cart-line-info"><strong>${esc(line.name)}</strong><span>${taka(line.price)} each</span></div>
            <div class="qty-control">
              <button data-qty="${line.id}:${line.qty - 1}" aria-label="Decrease">${icon('minus', 14)}</button>
              <span>${line.qty}</span>
              <button data-qty="${line.id}:${line.qty + 1}" aria-label="Increase">${icon('plus', 14)}</button>
            </div>
            <strong>${taka(line.price * line.qty)}</strong>
          </div>`).join('') : emptyState('Your cart is empty', 'Add something delicious from the menu.')}
      </div>
      ${cart.length ? `<div class="drawer-foot">
        <div class="total-row"><span>Subtotal</span><span>${taka(subtotal)}</span></div>
        <div class="total-row"><span>Delivery ${delivery === 0 ? '(free over ৳1,000)' : ''}</span><span>${delivery ? taka(delivery) : 'Free'}</span></div>
        <div class="total-row"><span>VAT (5%)</span><span>${taka(vat)}</span></div>
        <div class="total-row total-grand"><span>Total</span><span>${taka(subtotal + delivery + vat)}</span></div>
        <a href="#/checkout" class="btn btn-primary btn-block" data-close-cart>Checkout</a>
        <a href="#/menu" class="btn btn-ghost btn-block" data-close-cart>Continue browsing</a>
      </div>` : ''}
    </aside>`;
  on(root, '[data-close-cart]', 'click', () => toggleCart(false));
  on(root, '[data-qty]', 'click', (e) => {
    const [id, qty] = e.currentTarget.dataset.qty.split(':').map(Number);
    setCartQty(id, qty);
    renderCartDrawer();
  });
}
