// Checkout: cart review, delivery details, payment method, place order.
import { api } from '../services/api.js';
import { esc, qs, on } from '../utils/dom.js';
import { taka } from '../utils/format.js';
import { icon } from '../components/icons.js';
import { emptyState, toast } from '../components/ui.js';
import { getCart, setCartQty, clearCart, cartSubtotal, getUser } from '../services/state.js';

export async function checkoutPage(root) {
  const user = getUser();
  if (!user) {
    root.innerHTML = `<div class="container section">${emptyState('Login to checkout', 'Your cart is saved — log in and come back.')}
      <p style="text-align:center"><a class="btn btn-primary" href="#/login">Login</a></p></div>`;
    return;
  }
  function render() {
    const cart = getCart();
    if (!cart.length) {
      root.innerHTML = `<div class="container section">${emptyState('Your cart is empty', 'Add some dishes first.')}
        <p style="text-align:center"><a class="btn btn-primary" href="#/menu">Browse menu</a></p></div>`;
      return;
    }
    const subtotal = cartSubtotal();
    const delivery = subtotal >= 1000 ? 0 : 60;
    const vat = Math.round(subtotal * 0.05);
    root.innerHTML = `<div class="container section">
      <p class="eyebrow">Almost there</p><h1>Checkout</h1>
      <div class="grid grid-2" style="align-items:start">
        <form id="checkout-form" class="card">
          <h2>Delivery details</h2>
          <div class="field"><label for="address">Delivery address</label>
            <textarea id="address" rows="2" required placeholder="House, road, area, Dhaka"></textarea></div>
          <div class="field"><label for="phone">Phone</label>
            <input id="phone" required value="${esc(user.phone || '')}" placeholder="01XXXXXXXXX" /></div>
          <div class="field"><label>Payment method</label>
            <div class="payment-options">
              <label class="payment-option"><input type="radio" name="pay" value="cod" checked />Cash on Delivery</label>
              <label class="payment-option"><input type="radio" name="pay" value="bkash" />bKash</label>
              <label class="payment-option"><input type="radio" name="pay" value="nagad" />Nagad</label>
            </div></div>
          <div class="field"><label for="note">Note for the kitchen (optional)</label>
            <input id="note" placeholder="Less spicy, extra beresta…" /></div>
          <button class="btn btn-primary btn-block" type="submit">${icon('check', 17)} Place order · ${taka(subtotal + delivery + vat)}</button>
        </form>
        <div class="card">
          <h2>Order summary</h2>
          ${cart.map((line) => `<div class="cart-line">
            <div class="cart-line-info"><strong>${esc(line.name)}</strong><span>${taka(line.price)} each</span></div>
            <div class="qty-control">
              <button type="button" data-qty="${line.id}:${line.qty - 1}">${icon('minus', 14)}</button>
              <span>${line.qty}</span>
              <button type="button" data-qty="${line.id}:${line.qty + 1}">${icon('plus', 14)}</button>
            </div><strong>${taka(line.price * line.qty)}</strong></div>`).join('')}
          <div style="display:grid;gap:.5rem;margin-top:1rem">
            <div class="total-row"><span>Subtotal</span><span>${taka(subtotal)}</span></div>
            <div class="total-row"><span>Delivery</span><span>${delivery ? taka(delivery) : 'Free'}</span></div>
            <div class="total-row"><span>VAT (5%)</span><span>${taka(vat)}</span></div>
            <div class="total-row total-grand"><span>Total</span><span>${taka(subtotal + delivery + vat)}</span></div>
          </div>
        </div>
      </div></div>`;
    on(root, '[data-qty]', 'click', (e) => {
      const [id, qty] = e.currentTarget.dataset.qty.split(':').map(Number);
      setCartQty(id, qty);
      render();
    });
    qs('#checkout-form', root).addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const { order } = await api.post('/api/orders', {
          items: getCart().map((l) => ({ menuItemId: l.id, qty: l.qty })),
          paymentMethod: root.querySelector('input[name="pay"]:checked').value,
          address: qs('#address', root).value,
          phone: qs('#phone', root).value,
          note: qs('#note', root).value,
        });
        clearCart();
        toast(`Order #${order.id} placed! Total ${taka(order.total)}`);
        location.hash = '#/orders';
      } catch (err) { toast(err.message, 'error'); }
    });
  }
  render();
}
