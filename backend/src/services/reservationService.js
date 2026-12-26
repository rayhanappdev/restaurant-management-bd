// Table reservations with capacity / time-overlap conflict checks.
const store = require('../models/store');
const { nextId } = require('../models/store');
const C = require('../config/constants');
const { requireString, optionalString, requireInt } = require('../utils/validate');
const { badRequest, notFound, conflict, forbidden } = require('../utils/errors');
const { isValidDateStr, timeToMinutes, todayStr } = require('../utils/dates');

function pickTableSize(guests, requested) {
  const sizes = Object.keys(C.TABLES).map(Number).sort((a, b) => a - b);
  if (requested !== undefined && requested !== null && requested !== '') {
    const size = requireInt(requested, 'Table size');
    if (!sizes.includes(size)) throw badRequest(`Table size must be one of: ${sizes.join(', ')}`);
    if (size < guests) throw badRequest('Table size must seat all guests');
    return size;
  }
  const fit = sizes.find((s) => s >= guests);
  if (!fit) throw badRequest('For parties above 8, please call the restaurant');
  return fit;
}

function assertSlotAvailable(date, time, tableSize, excludeId = null) {
  const start = timeToMinutes(time);
  const overlapping = store.reservations.filter((r) => {
    if (r.id === excludeId || r.date !== date || r.tableSize !== tableSize) return false;
    if (!['pending', 'confirmed'].includes(r.status)) return false;
    const other = timeToMinutes(r.time);
    return Math.abs(other - start) < C.RESERVATION_WINDOW_MINUTES;
  });
  if (overlapping.length >= C.TABLES[tableSize]) {
    throw conflict(`No ${tableSize}-seat tables left at ${time} on ${date}. Try another time.`);
  }
}

function createReservation(user, body = {}) {
  const date = requireString(body.date, 'Date');
  if (!isValidDateStr(date)) throw badRequest('Date must be YYYY-MM-DD');
  if (date < todayStr()) throw badRequest('Reservation date cannot be in the past');
  const time = requireString(body.time, 'Time');
  const minutes = timeToMinutes(time);
  if (minutes === null) throw badRequest('Time must be HH:MM');
  if (minutes < C.OPEN_HOUR * 60 || minutes > C.CLOSE_HOUR * 60) {
    throw badRequest(`We take reservations between ${C.OPEN_HOUR}:00 and ${C.CLOSE_HOUR}:00`);
  }
  const guests = requireInt(body.guests, 'Guests', { min: 1, max: 20 });
  const tableSize = pickTableSize(guests, body.tableSize);
  assertSlotAvailable(date, time, tableSize);
  const reservation = {
    id: nextId('reservation'), userId: user.id,
    name: optionalString(body.name, 'Name', 80) || user.name,
    phone: optionalString(body.phone, 'Phone', 20) || user.phone || '',
    date, time, guests, tableSize,
    note: optionalString(body.note, 'Note', 300),
    status: 'pending',
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
  store.reservations.push(reservation);
  return reservation;
}

function listMine(user) {
  return store.reservations.filter((r) => r.userId === user.id)
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
}

function listAll(query = {}) {
  let list = [...store.reservations];
  if (query.date) list = list.filter((r) => r.date === query.date);
  if (query.status) list = list.filter((r) => r.status === query.status);
  return list.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}

function findReservation(id) {
  const r = store.reservations.find((x) => x.id === Number(id));
  if (!r) throw notFound('Reservation not found');
  return r;
}

function cancelReservation(user, id) {
  const r = findReservation(id);
  if (user.role !== 'admin' && r.userId !== user.id) throw forbidden('This is not your reservation');
  if (['completed', 'cancelled'].includes(r.status)) throw badRequest(`Reservation is already ${r.status}`);
  r.status = 'cancelled';
  r.updatedAt = new Date().toISOString();
  return r;
}

function updateStatus(id, status) {
  const r = findReservation(id);
  if (!C.RESERVATION_STATUSES.includes(status)) throw badRequest('Invalid reservation status');
  if (r.status === 'cancelled' || r.status === 'completed') {
    throw badRequest(`A ${r.status} reservation cannot change status`);
  }
  if (status === 'confirmed') assertSlotAvailable(r.date, r.time, r.tableSize, r.id);
  r.status = status;
  r.updatedAt = new Date().toISOString();
  return r;
}

function availability(query = {}) {
  const date = query.date || todayStr();
  if (!isValidDateStr(date)) throw badRequest('Date must be YYYY-MM-DD');
  return Object.entries(C.TABLES).map(([size, total]) => {
    const booked = store.reservations.filter((r) =>
      r.date === date && r.tableSize === Number(size) && ['pending', 'confirmed'].includes(r.status)).length;
    return { tableSize: Number(size), totalTables: total, bookedThatDay: booked };
  });
}

module.exports = { createReservation, listMine, listAll, cancelReservation, updateStatus, availability, assertSlotAvailable };
