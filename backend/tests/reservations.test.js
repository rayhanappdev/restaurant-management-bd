const { test } = require('node:test');
const assert = require('node:assert/strict');
const { fresh } = require('./helpers');
const reservations = require('../src/services/reservationService');
const { todayStr } = require('../src/utils/dates');

test('customer can book a table and see it in my reservations', () => {
  const { customer } = fresh();
  const r = reservations.createReservation(customer, { date: todayStr(2), time: '19:00', guests: 3 });
  assert.equal(r.tableSize, 4);
  assert.equal(r.status, 'pending');
  assert.ok(reservations.listMine(customer).some((x) => x.id === r.id));
});

test('reservation validation: past date, bad time, too many guests', () => {
  const { customer } = fresh();
  assert.throws(() => reservations.createReservation(customer, { date: todayStr(-1), time: '19:00', guests: 2 }), /past/);
  assert.throws(() => reservations.createReservation(customer, { date: todayStr(1), time: '25:00', guests: 2 }), /HH:MM/);
  assert.throws(() => reservations.createReservation(customer, { date: todayStr(1), time: '08:00', guests: 2 }), /reservations between/);
  assert.throws(() => reservations.createReservation(customer, { date: todayStr(1), time: '19:00', guests: 0 }), /Guests/);
});

test('table size must seat all guests', () => {
  const { customer } = fresh();
  assert.throws(
    () => reservations.createReservation(customer, { date: todayStr(1), time: '19:00', guests: 6, tableSize: 4 }),
    /seat all guests/,
  );
});

test('conflict when all tables of a size are booked in the window', () => {
  const { customer, other } = fresh();
  const date = todayStr(3);
  // 8-seat tables: only 2 exist.
  reservations.createReservation(customer, { date, time: '19:00', guests: 8 });
  reservations.createReservation(other, { date, time: '19:30', guests: 7 });
  assert.throws(
    () => reservations.createReservation(customer, { date, time: '20:00', guests: 8 }),
    /No 8-seat tables/,
  );
  // Same size far outside the 90-minute window is fine.
  const late = reservations.createReservation(customer, { date, time: '21:30', guests: 8 });
  assert.equal(late.tableSize, 8);
});

test('cancel frees the slot and only owner/admin can cancel', () => {
  const { customer, other } = fresh();
  const r = reservations.createReservation(customer, { date: todayStr(2), time: '18:00', guests: 2 });
  assert.throws(() => reservations.cancelReservation(other, r.id), /not your reservation/);
  const cancelled = reservations.cancelReservation(customer, r.id);
  assert.equal(cancelled.status, 'cancelled');
  assert.throws(() => reservations.cancelReservation(customer, r.id), /already cancelled/);
});

test('admin can confirm and complete a reservation', () => {
  const { customer } = fresh();
  const r = reservations.createReservation(customer, { date: todayStr(1), time: '12:00', guests: 2 });
  assert.equal(reservations.updateStatus(r.id, 'confirmed').status, 'confirmed');
  assert.equal(reservations.updateStatus(r.id, 'completed').status, 'completed');
  assert.throws(() => reservations.updateStatus(r.id, 'confirmed'), /cannot change/);
});
