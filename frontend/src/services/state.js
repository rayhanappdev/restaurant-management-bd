// Client state: session, theme and cart — persisted in localStorage.
const listeners = new Set();
function emit() { listeners.forEach((fn) => fn()); }
export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function getToken() { return localStorage.getItem('kg_token') || ''; }
export function getUser() {
  try { return JSON.parse(localStorage.getItem('kg_user') || 'null'); } catch { return null; }
}
export function setSession(token, user) {
  localStorage.setItem('kg_token', token);
  localStorage.setItem('kg_user', JSON.stringify(user));
  emit();
}
export function clearSession() {
  localStorage.removeItem('kg_token');
  localStorage.removeItem('kg_user');
  emit();
}
export function isAdmin() { const u = getUser(); return Boolean(u && u.role === 'admin'); }

export function getTheme() { return localStorage.getItem('kg_theme') || 'light'; }
export function setTheme(theme) {
  localStorage.setItem('kg_theme', theme);
  document.documentElement.dataset.theme = theme;
  emit();
}
export function initTheme() { document.documentElement.dataset.theme = getTheme(); }

// Cart: [{ id, name, price, qty }]
export function getCart() {
  try { return JSON.parse(localStorage.getItem('kg_cart') || '[]'); } catch { return []; }
}
function saveCart(cart) { localStorage.setItem('kg_cart', JSON.stringify(cart)); emit(); }
export function addToCart(item, qty = 1) {
  const cart = getCart();
  const line = cart.find((l) => l.id === item.id);
  if (line) line.qty = Math.min(20, line.qty + qty);
  else cart.push({ id: item.id, name: item.name, price: item.price, qty });
  saveCart(cart);
}
export function setCartQty(id, qty) {
  let cart = getCart();
  if (qty <= 0) cart = cart.filter((l) => l.id !== id);
  else cart.forEach((l) => { if (l.id === id) l.qty = Math.min(20, qty); });
  saveCart(cart);
}
export function clearCart() { saveCart([]); }
export function cartCount() { return getCart().reduce((s, l) => s + l.qty, 0); }
export function cartSubtotal() { return getCart().reduce((s, l) => s + l.price * l.qty, 0); }
