// Login / register pages with demo account quick-fill.
import { api } from '../services/api.js';
import { qs } from '../utils/dom.js';
import { icon } from '../components/icons.js';
import { toast } from '../components/ui.js';
import { setSession, getUser } from '../services/state.js';

function demoBox() {
  return `<div class="demo-box">
    <strong>Demo accounts</strong> (password <code>demo1234</code>)
    <div>
      <button type="button" class="btn btn-ghost btn-sm" data-demo="admin@khabarghor.bd">Admin demo</button>
      <button type="button" class="btn btn-ghost btn-sm" data-demo="customer@khabarghor.bd">Customer demo</button>
    </div>
  </div>`;
}

export async function loginPage(root) {
  if (getUser()) { location.hash = '#/'; return; }
  root.innerHTML = `<div class="container"><div class="auth-wrap card">
    <p class="eyebrow">Welcome back</p><h1>Login</h1>
    <form id="login-form">
      <div class="field"><label for="email">Email</label><input id="email" type="email" required autocomplete="email" /></div>
      <div class="field"><label for="password">Password</label><input id="password" type="password" required autocomplete="current-password" /></div>
      <button class="btn btn-primary btn-block" type="submit">${icon('user', 17)} Login</button>
    </form>
    ${demoBox()}
    <p style="margin-top:1rem">New here? <a href="#/register">Create an account</a></p>
  </div></div>`;
  root.querySelectorAll('[data-demo]').forEach((b) => b.addEventListener('click', () => {
    qs('#email', root).value = b.dataset.demo;
    qs('#password', root).value = 'demo1234';
  }));
  qs('#login-form', root).addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const data = await api.post('/api/auth/login', {
        email: qs('#email', root).value, password: qs('#password', root).value,
      });
      setSession(data.token, data.user);
      toast(`Welcome, ${data.user.name}!`);
      location.hash = data.user.role === 'admin' ? '#/admin' : '#/menu';
    } catch (err) { toast(err.message, 'error'); }
  });
}

export async function registerPage(root) {
  if (getUser()) { location.hash = '#/'; return; }
  root.innerHTML = `<div class="container"><div class="auth-wrap card">
    <p class="eyebrow">Join KhabarGhor BD</p><h1>Create account</h1>
    <form id="register-form">
      <div class="field"><label for="name">Full name</label><input id="name" required autocomplete="name" /></div>
      <div class="field"><label for="email">Email</label><input id="email" type="email" required autocomplete="email" /></div>
      <div class="field"><label for="phone">Phone</label><input id="phone" autocomplete="tel" placeholder="01XXXXXXXXX" /></div>
      <div class="field"><label for="password">Password (min 6 characters)</label><input id="password" type="password" required minlength="6" autocomplete="new-password" /></div>
      <button class="btn btn-primary btn-block" type="submit">${icon('check', 17)} Register</button>
    </form>
    <p style="margin-top:1rem">Already have an account? <a href="#/login">Login</a></p>
  </div></div>`;
  qs('#register-form', root).addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const data = await api.post('/api/auth/register', {
        name: qs('#name', root).value, email: qs('#email', root).value,
        phone: qs('#phone', root).value, password: qs('#password', root).value,
      });
      setSession(data.token, data.user);
      toast('Account created. Happy eating!');
      location.hash = '#/menu';
    } catch (err) { toast(err.message, 'error'); }
  });
}
