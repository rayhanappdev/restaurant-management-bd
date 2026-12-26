// Menu page: search, category chips, veg/spicy filters, sorting, reviews.
import { api } from '../services/api.js';
import { esc, on, qs } from '../utils/dom.js';
import { icon } from '../components/icons.js';
import { dishCard, loading, emptyState, errorState, toast, stars } from '../components/ui.js';
import { addToCart, getUser } from '../services/state.js';
import { toggleCart } from '../components/cartDrawer.js';

export async function menuPage(root) {
  root.innerHTML = `<div class="container section">${loading('Loading the menu…')}</div>`;
  let categories;
  try {
    ({ categories } = await api.get('/api/categories'));
  } catch (err) {
    root.innerHTML = `<div class="container section">${errorState(err.message)}</div>`;
    return;
  }
  const state = { q: '', categoryId: '', veg: false, spicy: false, sort: 'popular' };
  let itemsById = new Map();

  root.innerHTML = `<div class="container section">
    <p class="eyebrow">KhabarGhor BD</p><h1>Our menu</h1>
    <p class="muted">All prices in Bangladeshi taka (৳), VAT 5% added at checkout.</p>
    <div class="toolbar">
      <div class="toolbar-row">
        <div class="search-box">${icon('search', 18)}<input id="menu-search" type="search" placeholder="Search biryani, fuchka, tehari…" aria-label="Search dishes" /></div>
        <select id="menu-sort" aria-label="Sort dishes">
          <option value="popular">Most popular</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>
      <div class="toolbar-row">
        <div class="chips" id="menu-categories">
          <button class="chip active" data-cat="">All</button>
          ${categories.map((c) => `<button class="chip" data-cat="${c.id}">${esc(c.name)}</button>`).join('')}
        </div>
        <div class="checkbox-row">
          <label><input type="checkbox" id="filter-veg" /> Veg only</label>
          <label><input type="checkbox" id="filter-spicy" /> Spicy only</label>
        </div>
      </div>
    </div>
    <div id="menu-grid">${loading()}</div>
    <section class="section" style="padding-bottom:0">
      <div class="section-head"><div><p class="eyebrow">Feedback</p><h2>Customer reviews</h2></div></div>
      <div id="reviews-area">${loading('Loading reviews…')}</div>
    </section>
  </div>`;

  async function loadItems() {
    const params = new URLSearchParams();
    if (state.q) params.set('q', state.q);
    if (state.categoryId) params.set('categoryId', state.categoryId);
    if (state.veg) params.set('veg', 'true');
    if (state.spicy) params.set('spicy', 'true');
    params.set('sort', state.sort);
    const grid = qs('#menu-grid', root);
    try {
      const { items } = await api.get(`/api/menu?${params}`);
      itemsById = new Map(items.map((i) => [i.id, i]));
      grid.innerHTML = items.length
        ? `<div class="grid grid-3">${items.map(dishCard).join('')}</div>`
        : emptyState('No dishes match', 'Try a different search or clear the filters.');
      on(grid, '[data-add]', 'click', (e) => {
        const item = itemsById.get(Number(e.currentTarget.dataset.add));
        if (item) { addToCart(item); toast(`${item.name} added to cart`); toggleCart(true); }
      });
    } catch (err) {
      grid.innerHTML = errorState(err.message);
    }
  }

  async function loadReviews() {
    const area = qs('#reviews-area', root);
    try {
      const data = await api.get('/api/reviews');
      const user = getUser();
      area.innerHTML = `
        <p class="muted">Average <strong>${data.average ?? '—'}</strong> from ${data.count} reviews.</p>
        <div class="grid grid-3">${data.reviews.slice(0, 6).map((r) => `
          <article class="card review-card">${stars(r.rating)}<p>“${esc(r.comment)}”</p>
          <p class="muted"><strong>${esc(r.userName)}</strong>${r.itemName ? ` · ${esc(r.itemName)}` : ''}</p></article>`).join('')}
        </div>
        ${user ? `<form id="review-form" class="card" style="margin-top:1.25rem">
          <h3>Write a review</h3>
          <div class="field"><label>Your rating</label>
            <div class="rating-input" id="rating-input">${[1,2,3,4,5].map((n) =>
              `<button type="button" data-rating="${n}" aria-label="${n} stars">${icon('star', 26)}</button>`).join('')}</div></div>
          <div class="field"><label for="review-comment">Comment</label>
            <textarea id="review-comment" rows="3" required placeholder="How was the food and service?"></textarea></div>
          <button class="btn btn-primary" type="submit">Post review</button>
        </form>` : `<p style="margin-top:1rem"><a href="#/login">Log in</a> to write a review.</p>`}`;
      let rating = 5;
      const paint = () => on(area, '[data-rating]', 'click', () => {});
      const buttons = [...area.querySelectorAll('[data-rating]')];
      const refresh = () => buttons.forEach((b) => b.classList.toggle('on', Number(b.dataset.rating) <= rating));
      buttons.forEach((b) => b.addEventListener('click', () => { rating = Number(b.dataset.rating); refresh(); }));
      refresh(); paint();
      const form = qs('#review-form', root);
      if (form) form.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await api.post('/api/reviews', { rating, comment: qs('#review-comment', root).value });
          toast('Thanks for your review!');
          loadReviews();
        } catch (err) { toast(err.message, 'error'); }
      });
    } catch (err) {
      area.innerHTML = errorState(err.message);
    }
  }

  let debounce;
  qs('#menu-search', root).addEventListener('input', (e) => {
    clearTimeout(debounce);
    debounce = setTimeout(() => { state.q = e.target.value.trim(); loadItems(); }, 250);
  });
  qs('#menu-sort', root).addEventListener('change', (e) => { state.sort = e.target.value; loadItems(); });
  qs('#filter-veg', root).addEventListener('change', (e) => { state.veg = e.target.checked; loadItems(); });
  qs('#filter-spicy', root).addEventListener('change', (e) => { state.spicy = e.target.checked; loadItems(); });
  on(root, '[data-cat]', 'click', (e) => {
    state.categoryId = e.currentTarget.dataset.cat;
    root.querySelectorAll('[data-cat]').forEach((b) => b.classList.toggle('active', b === e.currentTarget));
    loadItems();
  });
  loadItems();
  loadReviews();
}
