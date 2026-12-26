// Shared test helpers: fresh seeded store + demo users per test file.
const store = require('../src/models/store');
const { resetStore } = require('../src/models/store');

function fresh() {
  resetStore();
  return {
    store,
    admin: store.users.find((u) => u.role === 'admin'),
    customer: store.users.find((u) => u.email === 'customer@khabarghor.bd'),
    other: store.users.find((u) => u.email === 'farhana@example.com'),
  };
}
module.exports = { fresh };
