// Table reservations: booking form, availability, my bookings.
import { api } from '../services/api.js';
import { esc, qs, on } from '../utils/dom.js';
import { formatDate, todayStr } from '../utils/format.js';
import { icon } from '../components/icons.js';
import { loading, emptyState, errorState, toast, statusBadge } from '../components/ui.js';
import { getUser } from '../services/state.js';

export async function reservationsPage(root) {
  const user = getUser();
  root.innerHTML = `<div class="container section">
    <p class="eyebrow">Dine with us</p><h1>Book a table</h1>
    <p class="muted">Open daily 10 AM – 10 PM. Each booking holds your table for 90 minutes.</p>
    <div class="grid grid-2" style="align-items:start">
      <form id="reservation-form" class="card">
        <h2>Reservation details</h2>
        <div class="form-row">
          <div class="field"><label for="date">Date</label>
            <input id="date" type="date" required min="${todayStr()}" value="${todayStr()}" /></div>
          <div class="field"><label for="time">Time</label>
            <input id="time" type="time" required min="10:00" max="22:00" value="19:00" /></div>
        </div>
        <div class="form-row">
          <div class="field"><label for="guests">Guests</label>
            <input id="guests" type="number" min="1" max="20" value="2" required /></div>
          <div class="field"><label for="tableSize">Table size</label>
            <select id="tableSize">
              <option value="">Best fit</option><option value="2">2 seats</option>
              <option value="4">4 seats</option><option value="6">6 seats</option><option value="8">8 seats</option>
            </select></div>
        </div>
        <div class="form-row">
          <div class="field"><label for="name">Name</label>
            <input id="name" value="${esc(user ? user.name : '')}" placeholder="Your name" /></div>
          <div class="field"><label for="phone">Phone</label>
            <input id="phone" value="${esc(user ? user.phone || '' : '')}" placeholder="01XXXXXXXXX" /></div>
        </div>
        <div class="field"><label for="note">Special request (optional)</label>
          <input id="note" placeholder="Window seat, birthday, wheelchair access…" /></div>
        ${user
          ? `<button class="btn btn-primary btn-block" type="submit">${icon('calendar', 17)} Reserve table</button>`
          : `<a class="btn btn-primary btn-block" href="#/login">Login to reserve</a>`}
        <div id="availability" style="margin-top:1rem">${loading('Checking tables…')}</div>
      </form>
      <div>
        <h2>My reservations</h2>
        <div id="my-reservations">${user ? loading() : emptyState('Login to see your bookings')}</div>
      </div>
    </div></div>`;

  async function loadAvailability() {
    const area = qs('#availability', root);
    try {
      const { tables } = await api.get(`/api/reservations/availability?date=${qs('#date', root).value}`);
      area.innerHTML = `<h3>Tables on ${formatDate(qs('#date', root).value)}</h3>
        <div class="kv">${tables.map((t) =>
          `<span><strong>${t.tableSize}-seat:</strong> ${t.totalTables} tables, ${t.bookedThatDay} booked</span>`).join('')}</div>`;
    } catch (err) { area.innerHTML = errorState(err.message); }
  }

  async function loadMine() {
    if (!user) return;
    const area = qs('#my-reservations', root);
    try {
      const { reservations } = await api.get('/api/reservations/mine');
      area.innerHTML = reservations.length ? `<div class="grid" style="gap:1rem">${reservations.map((r) => `
        <article class="card reservation-card">
          <div class="order-head"><strong>${formatDate(r.date)} · ${esc(r.time)}</strong>${statusBadge(r.status)}</div>
          <div class="kv"><span><strong>${r.guests}</strong> guests</span><span><strong>${r.tableSize}-seat</strong> table</span>
          ${r.note ? `<span>${esc(r.note)}</span>` : ''}</div>
          ${['pending', 'confirmed'].includes(r.status)
            ? `<div><button class="btn btn-ghost btn-sm" data-cancel="${r.id}">Cancel reservation</button></div>` : ''}
        </article>`).join('')}</div>`
        : emptyState('No reservations yet', 'Book your first table using the form.');
      on(area, '[data-cancel]', 'click', async (e) => {
        try {
          await api.post(`/api/reservations/${e.currentTarget.dataset.cancel}/cancel`);
          toast('Reservation cancelled');
          loadMine(); loadAvailability();
        } catch (err) { toast(err.message, 'error'); }
      });
    } catch (err) { area.innerHTML = errorState(err.message); }
  }

  qs('#date', root).addEventListener('change', loadAvailability);
  const form = qs('#reservation-form', root);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!user) return;
    try {
      const { reservation } = await api.post('/api/reservations', {
        date: qs('#date', root).value, time: qs('#time', root).value,
        guests: Number(qs('#guests', root).value),
        tableSize: qs('#tableSize', root).value || undefined,
        name: qs('#name', root).value, phone: qs('#phone', root).value,
        note: qs('#note', root).value,
      });
      toast(`Table reserved for ${formatDate(reservation.date)} at ${reservation.time}`);
      loadMine(); loadAvailability();
    } catch (err) { toast(err.message, 'error'); }
  });
  loadAvailability();
  loadMine();
}
