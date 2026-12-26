// Home: hero, popular dishes, features, categories, reviews.
import { api } from '../services/api.js';
import { esc, on } from '../utils/dom.js';
import { icon } from '../components/icons.js';
import { dishCard, loading, errorState, toast, stars } from '../components/ui.js';
import { addToCart } from '../services/state.js';
import { toggleCart } from '../components/cartDrawer.js';

export async function homePage(root) {
  root.innerHTML = `<div class="container section">${loading('Setting the table…')}</div>`;
  let popular; let categories; let reviews;
  try {
    [{ items: popular }, { categories }, reviews] = await Promise.all([
      api.get('/api/menu?popular=true&availableOnly=true'),
      api.get('/api/categories'),
      api.get('/api/reviews'),
    ]);
  } catch (err) {
    root.innerHTML = `<div class="container section">${errorState(err.message)}</div>`;
    return;
  }
  const byId = new Map(popular.map((i) => [i.id, i]));
  root.innerHTML = `<div class="container">
    <section class="section" style="padding-bottom:0">
      <div class="hero">
        <p class="eyebrow" style="color:#fde68a">Dhanmondi · Dhaka · Since 2018</p>
        <h1>Real Bangladeshi flavour, from kacchi to fuchka.</h1>
        <p>Order your favourites for home delivery, or book a table and let us serve you hot from the handi. Prices in taka, payment by cash, bKash or Nagad.</p>
        <div class="hero-actions">
          <a class="btn btn-light" href="#/menu">${icon('menu', 17)} Browse the menu</a>
          <a class="btn btn-outline-light" href="#/reservations">${icon('calendar', 17)} Book a table</a>
        </div>
        <div class="hero-stats">
          <div><strong>24+</strong><span>Dishes on the menu</span></div>
          <div><strong>${reviews.average ?? '—'}</strong><span>Average rating (${reviews.count} reviews)</span></div>
          <div><strong>30 min</strong><span>Typical delivery</span></div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-head"><div><p class="eyebrow">Most loved</p><h2>Popular dishes</h2></div>
      <a class="btn btn-ghost" href="#/menu">Full menu ${icon('menu', 16)}</a></div>
      <div class="grid grid-3">${popular.slice(0, 6).map(dishCard).join('')}</div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="section-head"><div><p class="eyebrow">Explore</p><h2>Categories</h2></div></div>
      <div class="feature-grid">${categories.map((c) => `
        <a class="card feature-card" href="#/menu" style="color:inherit">
          <div class="icon-wrap">${icon('bowl', 26)}</div>
          <h3>${esc(c.name)}</h3><p class="muted">${esc(c.description)}</p>
          <strong>${c.itemCount} dishes</strong></a>`).join('')}
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="feature-grid">
        <div class="card feature-card"><div class="icon-wrap">${icon('bag', 26)}</div>
          <h3>Fast delivery</h3><p class="muted">Free delivery on orders over ৳1,000 anywhere in Dhaka city.</p></div>
        <div class="card feature-card"><div class="icon-wrap">${icon('calendar', 26)}</div>
          <h3>Table booking</h3><p class="muted">Reserve 2, 4, 6 or 8-seat tables online in under a minute.</p></div>
        <div class="card feature-card"><div class="icon-wrap">${icon('star', 26)}</div>
          <h3>Honest reviews</h3><p class="muted">Real customer ratings on every dish, shown on the menu.</p></div>
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="section-head"><div><p class="eyebrow">Guests say</p><h2>Recent reviews</h2></div></div>
      <div class="grid grid-3">${reviews.reviews.slice(0, 3).map((r) => `
        <article class="card review-card">${stars(r.rating)}
          <p>“${esc(r.comment)}”</p>
          <p class="muted"><strong>${esc(r.userName)}</strong>${r.itemName ? ` · on ${esc(r.itemName)}` : ''}</p>
        </article>`).join('') || '<p class="muted">No reviews yet.</p>'}
      </div>
    </section>
  </div>`;
  on(root, '[data-add]', 'click', (e) => {
    const item = byId.get(Number(e.currentTarget.dataset.add));
    if (item) { addToCart(item); toast(`${item.name} added to cart`); toggleCart(true); }
  });
}
