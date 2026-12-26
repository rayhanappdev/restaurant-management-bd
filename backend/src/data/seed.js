// Seed data: demo users, menu categories, 24 Bangladeshi dishes,
// plus sample orders / reservations / reviews so dashboards have real data.
const { hashPassword } = require('../utils/security');
const { todayStr } = require('../utils/dates');
const env = require('../config/env');

const CATEGORIES = [
  { name: 'Biryani & Rice', description: 'Fragrant rice specials cooked in a handi', icon: 'rice' },
  { name: 'Curries & Mains', description: 'Slow-cooked Bangladeshi curries and bhunas', icon: 'curry' },
  { name: 'Street Food', description: 'Fuchka, chotpoti and cha-er dokan favourites', icon: 'street' },
  { name: 'Grill & Kebab', description: 'Charcoal-grilled kebabs and tikkas', icon: 'grill' },
  { name: 'Drinks & Desserts', description: 'Borhani, lassi and mishti to finish', icon: 'dessert' },
  { name: 'Breakfast', description: 'Paratha, halim and morning classics', icon: 'breakfast' },
];

// [categoryIndex, name, priceBDT, description, veg, spicy, prepMinutes, popular]
const DISHES = [
  [0, 'Kacchi Biryani', 420, 'Old Dhaka style mutton kacchi layered with fragrant basmati, potato and saffron milk.', false, true, 25, true],
  [0, 'Chicken Tehari', 260, 'Mustard-oil chicken tehari with green chilli and crispy beresta onions.', false, true, 20, true],
  [0, 'Beef Tehari', 320, 'Tender beef cubes folded through spiced chinigura rice.', false, true, 20, false],
  [0, 'Morog Polao', 340, 'Whole chicken roast served over ghee polao with boiled egg.', false, false, 25, true],
  [0, 'Khichuri with Beef Bhuna', 300, 'Rainy-day bhuna khichuri with spicy beef bhuna and salad.', false, true, 20, false],
  [0, 'Vegetable Fried Rice', 220, 'Wok-tossed rice with seasonal vegetables and egg ribbons.', true, false, 15, false],
  [1, 'Beef Bhuna', 380, 'Slow-bhuna beef in onion, ginger and dry red chilli masala.', false, true, 25, true],
  [1, 'Chicken Roast', 320, 'Biye-bari style chicken roast in rich cashew-poppy gravy.', false, false, 25, true],
  [1, 'Rui Fish Curry', 290, 'Rui fish simmered in tomato and mustard gravy with coriander.', false, true, 20, false],
  [1, 'Ilish Bhaja with Rice', 550, 'Golden fried hilsa with steamed rice, green chilli and lemon.', false, false, 20, true],
  [1, 'Dal Tadka', 140, 'Yellow dal finished with ghee, garlic and dry chilli tadka.', true, false, 12, false],
  [1, 'Shorshe Begun', 180, 'Brinjal cooked in sharp mustard paste, a Bengali classic.', true, true, 15, false],
  [2, 'Fuchka (10 pcs)', 120, 'Crisp shells with spiced potato, tamarind water and grated egg.', false, true, 8, true],
  [2, 'Chotpoti', 110, 'Yellow peas in tangy tamarind sauce with fuchka crumbs and egg.', false, true, 8, true],
  [2, 'Jhalmuri', 80, 'Puffed rice tossed with mustard oil, onion, chilli and chanachur.', true, true, 5, false],
  [2, 'Singara (2 pcs)', 60, 'Flaky pastry with spiced potato and peanut filling.', true, true, 6, false],
  [3, 'Chicken Tikka Kebab', 280, 'Charcoal-grilled chicken tikka with mint chutney and naan.', false, true, 18, true],
  [3, 'Beef Sheek Kebab', 340, 'Minced beef sheek kebab with green chilli and coriander.', false, true, 18, false],
  [3, 'Grilled Pomfret', 480, 'Whole pomfret marinated in mustard and grilled over charcoal.', false, true, 22, false],
  [4, 'Borhani', 90, 'Spiced yoghurt drink — the biryani essential.', true, false, 3, true],
  [4, 'Sweet Lassi', 110, 'Thick creamy lassi with a malai top.', true, false, 4, false],
  [4, 'Mishti Doi', 100, 'Caramelised sweet curd set in an earthen pot.', true, false, 2, true],
  [5, 'Paratha with Beef Nihari', 240, 'Flaky paratha with slow-cooked beef nihari and ginger juliennes.', false, true, 15, true],
  [5, 'Halim with Naan', 200, 'Slow-simmered lentil and beef halim with beresta and lemon.', false, true, 12, false],
];

function buildSeed() {
  const now = new Date().toISOString();
  const users = [
    { id: 1, name: 'Restaurant Admin', email: 'admin@khabarghor.bd', phone: '01700000001', role: 'admin', passwordHash: hashPassword(env.demoPassword), createdAt: now },
    { id: 2, name: 'Demo Customer', email: 'customer@khabarghor.bd', phone: '01700000002', role: 'customer', passwordHash: hashPassword(env.demoPassword), createdAt: now },
    { id: 3, name: 'Farhana Islam', email: 'farhana@example.com', phone: '01800000003', role: 'customer', passwordHash: hashPassword(env.demoPassword), createdAt: now },
  ];
  const categories = CATEGORIES.map((c, i) => ({ id: i + 1, ...c, createdAt: now }));
  const menuItems = DISHES.map((d, i) => ({
    id: i + 1,
    categoryId: d[0] + 1,
    name: d[1],
    price: d[2],
    description: d[3],
    veg: d[4],
    spicy: d[5],
    prepMinutes: d[6],
    popular: d[7],
    available: true,
    createdAt: now,
    updatedAt: now,
  }));

  const mkOrder = (id, userId, lines, status, daysAgo, payment) => {
    const items = lines.map(([itemId, qty]) => {
      const item = menuItems[itemId - 1];
      return { menuItemId: itemId, name: item.name, price: item.price, qty, lineTotal: item.price * qty };
    });
    const subtotal = items.reduce((s, l) => s + l.lineTotal, 0);
    const deliveryFee = subtotal >= 1000 ? 0 : 60;
    const vat = Math.round(subtotal * 0.05);
    const created = new Date();
    created.setDate(created.getDate() - daysAgo);
    return {
      id, userId, items, subtotal, deliveryFee, vat, total: subtotal + deliveryFee + vat,
      paymentMethod: payment, address: 'House 12, Road 5, Dhanmondi, Dhaka', phone: '01700000002',
      note: '', status,
      history: [{ status: 'pending', at: created.toISOString() }, ...(status !== 'pending' ? [{ status, at: created.toISOString() }] : [])],
      createdAt: created.toISOString(), updatedAt: created.toISOString(),
    };
  };

  const orders = [
    mkOrder(1, 2, [[1, 2], [20, 2]], 'delivered', 0, 'bkash'),
    mkOrder(2, 3, [[2, 3], [13, 1]], 'preparing', 0, 'cod'),
    mkOrder(3, 2, [[7, 1], [8, 1], [22, 2]], 'delivered', 1, 'nagad'),
    mkOrder(4, 3, [[10, 1], [21, 1]], 'delivered', 2, 'bkash'),
    mkOrder(5, 2, [[14, 2], [15, 1]], 'confirmed', 0, 'cod'),
  ];

  const reservations = [
    { id: 1, userId: 2, name: 'Demo Customer', phone: '01700000002', date: todayStr(0), time: '19:00', guests: 4, tableSize: 4, note: 'Window seat if possible', status: 'confirmed', createdAt: now, updatedAt: now },
    { id: 2, userId: 3, name: 'Farhana Islam', phone: '01800000003', date: todayStr(1), time: '13:00', guests: 2, tableSize: 2, note: '', status: 'pending', createdAt: now, updatedAt: now },
    { id: 3, userId: 2, name: 'Demo Customer', phone: '01700000002', date: todayStr(-1), time: '20:00', guests: 6, tableSize: 6, note: 'Family dinner', status: 'completed', createdAt: now, updatedAt: now },
  ];

  const reviews = [
    { id: 1, userId: 2, menuItemId: 1, rating: 5, comment: 'Best kacchi outside Old Dhaka. The potato melts in your mouth.', createdAt: now },
    { id: 2, userId: 3, menuItemId: 13, rating: 5, comment: 'Fuchka water is perfectly tangy and spicy.', createdAt: now },
    { id: 3, userId: 2, menuItemId: null, rating: 4, comment: 'Clean place, quick service, borhani is a must.', createdAt: now },
    { id: 4, userId: 3, menuItemId: 8, rating: 4, comment: 'Chicken roast tastes just like biye bari food.', createdAt: now },
  ];

  return { users, categories, menuItems, orders, reservations, reviews };
}

module.exports = { buildSeed };
