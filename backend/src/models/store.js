// In-memory data store (demo persistence). Swap for a database in production.
const { buildSeed } = require('../data/seed');

const store = {
  users: [], categories: [], menuItems: [], orders: [], reservations: [], reviews: [],
  sessions: new Map(),
  counters: {},
};

function resetStore() {
  const seed = buildSeed();
  store.users = seed.users;
  store.categories = seed.categories;
  store.menuItems = seed.menuItems;
  store.orders = seed.orders;
  store.reservations = seed.reservations;
  store.reviews = seed.reviews;
  store.sessions = new Map();
  store.counters = {
    user: seed.users.length, category: seed.categories.length,
    menuItem: seed.menuItems.length, order: seed.orders.length,
    reservation: seed.reservations.length, review: seed.reviews.length,
  };
  return store;
}

function nextId(kind) {
  store.counters[kind] = (store.counters[kind] || 0) + 1;
  return store.counters[kind];
}

resetStore();
module.exports = store;
module.exports.resetStore = resetStore;
module.exports.nextId = nextId;
