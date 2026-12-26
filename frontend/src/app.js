// SPA entry: header/footer shell + hash router.
import { esc, on } from './utils/dom.js';
import { icon } from './components/icons.js';
import { toast } from './components/ui.js';
import { renderCartDrawer, toggleCart } from './components/cartDrawer.js';
import {
  getUser, clearSession, getTheme, setTheme, initTheme, cartCount, subscribe, isAdmin,
} from './services/state.js';
import { api } from './services/api.js';
import { homePage } from './pages/home.js';
import { menuPage } from './pages/menu.js';
import { checkoutPage } from './pages/checkout.js';
import { reservationsPage } from './pages/reservations.js';
import { ordersPage } from './pages/orders.js';
import { loginPage, registerPage } from './pages/auth.js';
import { adminPage } from './pages/admin.js';

const routes = [
  { pattern: /^#\/?$/, page: homePage, nav: 'home' },
  { pattern: /^#\/menu$/, page: menuPage, nav: 'menu' },
  { pattern: /^#\/checkout$/, page: checkoutPage, nav: 'menu' },
  { pattern: /^#\/reservations$/, page: reservationsPage, nav: 'reservations' },
  { pattern: /^#\/orders$/, page: ordersPage, nav: 'orders' },
  { pattern: /^#\/login$/, page: loginPage, nav: '' },
  { pattern: /^#\/register$/, page: registerPage, nav: '' },
  { pattern: /^#\/admin(?:\/(\w+))?$/, page: adminPage, nav: 'admin' },
];

function header(active) {
  const user = getUser();
  const count = cartCount();
  const link = (href, key, label, iconName) =>
    `<a href="${href}" class="${active === key ? 'active' : ''}">${icon(iconName, 17)} ${label}</a>`;
  return `<header class="site-header"><div class="container header-inner">
    <a class="logo" href="#/"><span class="logo-mark">${icon('bowl', 22)}</span>
      <span>KhabarGhor BD<small>RESTAURANT &amp; MANAGEMENT</small></span></a>
    <nav class="main-nav">
      ${link('#/', 'home', 'Home', 'home')}
      ${link('#/menu', 'menu', 'Menu', 'menu')}
      ${link('#/reservations', 'reservations', 'Book a Table', 'calendar')}
      ${user ? link('#/orders', 'orders', 'My Orders', 'bag') : ''}
      ${isAdmin() ? link('#/admin', 'admin', 'Admin', 'chart') : ''}
    </nav>
    <div class="header-actions">
      <button class="icon-btn" id="theme-btn" aria-label="Toggle theme">${icon(getTheme() === 'dark' ? 'sun' : 'moon')}</button>
      <button class="icon-btn" id="cart-btn" aria-label="Open cart">${icon('cart')}${count ? `<span class="cart-count">${count}</span>` : ''}</button>
      ${user
        ? `<span class="muted" style="font-weight:600">${esc(user.name.split(' ')[0])}</span>
           <button class="icon-btn" id="logout-btn" aria-label="Log out">${icon('logout')}</button>`
        : `<a class="btn btn-primary btn-sm" href="#/login">${icon('user', 16)} Login</a>`}
    </div>
  </div></header>`;
}

function footer() {
  return `<footer class="site-footer"><div class="container footer-inner">
    <span><strong>KhabarGhor BD</strong> — Dhanmondi, Dhaka · Open daily 10 AM – 10 PM</span>
    <span>${icon('phone', 15)} 01700-000000 · Built by Md Rabbi Rayhan</span>
  </div></footer>`;
}

async function render() {
  const hash = location.hash || '#/';
  const route = routes.find((r) => r.pattern.test(hash)) || routes[0];
  const match = route.pattern.exec(hash);
  const app = document.getElementById('app');
  app.innerHTML = `${header(route.nav)}<main id="page"></main>${footer()}`;
  on(app, '#theme-btn', 'click', () => setTheme(getTheme() === 'dark' ? 'light' : 'dark'));
  on(app, '#cart-btn', 'click', () => toggleCart(true));
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try { await api.post('/api/auth/logout'); } catch { /* session clears locally anyway */ }
      clearSession();
      toast('Logged out. See you soon!');
      location.hash = '#/';
    });
  }
  renderCartDrawer();
  const page = document.getElementById('page');
  try {
    await route.page(page, match ? match.slice(1) : []);
  } catch (err) {
    page.innerHTML = `<div class="container section"><div class="state state-error"><h3>Something went wrong</h3><p>${esc(err.message)}</p></div></div>`;
  }
  window.scrollTo({ top: 0 });
}

initTheme();
window.addEventListener('hashchange', render);
subscribe(() => {
  // Refresh header cart badge / theme without losing page state.
  const active = routes.find((r) => r.pattern.test(location.hash || '#/'));
  const headerEl = document.querySelector('.site-header');
  if (headerEl && active) {
    const tmp = document.createElement('div');
    tmp.innerHTML = header(active.nav);
    headerEl.replaceWith(tmp.firstElementChild);
    const app = document.getElementById('app');
    on(app, '#theme-btn', 'click', () => setTheme(getTheme() === 'dark' ? 'light' : 'dark'));
    on(app, '#cart-btn', 'click', () => toggleCart(true));
  }
});
render();
