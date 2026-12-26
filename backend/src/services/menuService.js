// Menu categories and dishes: public browsing + admin CRUD.
const store = require('../models/store');
const { nextId } = require('../models/store');
const { requireString, optionalString, requireNumber, requireInt } = require('../utils/validate');
const { badRequest, notFound, conflict } = require('../utils/errors');
const serializers = require('../models/serializers');

function ratingFor(itemId) {
  const list = store.reviews.filter((r) => r.menuItemId === itemId);
  if (!list.length) return null;
  return { average: Math.round((list.reduce((s, r) => s + r.rating, 0) / list.length) * 10) / 10, count: list.length };
}
function serializeItem(item) {
  const cat = store.categories.find((c) => c.id === item.categoryId);
  return serializers.menuItem(item, cat ? cat.name : '', ratingFor(item.id));
}
function findItem(id) {
  const item = store.menuItems.find((i) => i.id === Number(id));
  if (!item) throw notFound('Menu item not found');
  return item;
}
function findCategory(id) {
  const cat = store.categories.find((c) => c.id === Number(id));
  if (!cat) throw notFound('Category not found');
  return cat;
}

function listCategories() {
  return store.categories.map((c) => ({
    ...serializers.category(c),
    itemCount: store.menuItems.filter((i) => i.categoryId === c.id).length,
  }));
}

function listItems(query = {}) {
  let items = [...store.menuItems];
  if (query.categoryId) items = items.filter((i) => i.categoryId === Number(query.categoryId));
  if (query.q) {
    const q = String(query.q).toLowerCase();
    items = items.filter((i) => i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q));
  }
  if (query.veg === 'true') items = items.filter((i) => i.veg);
  if (query.spicy === 'true') items = items.filter((i) => i.spicy);
  if (query.availableOnly === 'true') items = items.filter((i) => i.available);
  if (query.popular === 'true') items = items.filter((i) => i.popular);
  const sort = query.sort || 'popular';
  if (sort === 'price-asc') items.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') items.sort((a, b) => b.price - a.price);
  else if (sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name));
  else items.sort((a, b) => Number(b.popular) - Number(a.popular) || a.id - b.id);
  return items.map(serializeItem);
}

function getItem(id) { return serializeItem(findItem(id)); }

function validateItemBody(body, partial = false) {
  const out = {};
  if (!partial || body.name !== undefined) out.name = requireString(body.name, 'Dish name', { min: 2, max: 100 });
  if (!partial || body.price !== undefined) out.price = Math.round(requireNumber(body.price, 'Price', { min: 1, max: 100000 }));
  if (!partial || body.categoryId !== undefined) {
    out.categoryId = requireInt(body.categoryId, 'Category', { min: 1 });
    findCategory(out.categoryId);
  }
  if (body.description !== undefined || !partial) out.description = optionalString(body.description, 'Description', 500);
  if (body.veg !== undefined) out.veg = Boolean(body.veg);
  if (body.spicy !== undefined) out.spicy = Boolean(body.spicy);
  if (body.popular !== undefined) out.popular = Boolean(body.popular);
  if (body.available !== undefined) out.available = Boolean(body.available);
  if (body.prepMinutes !== undefined) out.prepMinutes = requireInt(body.prepMinutes, 'Prep minutes', { min: 1, max: 180 });
  return out;
}

function createItem(body = {}) {
  const data = validateItemBody(body);
  const item = {
    id: nextId('menuItem'), veg: false, spicy: false, popular: false,
    available: true, prepMinutes: 15, ...data,
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
  store.menuItems.push(item);
  return serializeItem(item);
}

function updateItem(id, body = {}) {
  const item = findItem(id);
  Object.assign(item, validateItemBody(body, true), { updatedAt: new Date().toISOString() });
  return serializeItem(item);
}

function deleteItem(id) {
  const item = findItem(id);
  store.menuItems = store.menuItems.filter((i) => i.id !== item.id);
  return { ok: true, deletedId: item.id };
}

function createCategory(body = {}) {
  const name = requireString(body.name, 'Category name', { min: 2, max: 60 });
  if (store.categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
    throw conflict('A category with this name already exists');
  }
  const cat = {
    id: nextId('category'), name,
    description: optionalString(body.description, 'Description', 300),
    icon: optionalString(body.icon, 'Icon', 30) || 'rice',
    createdAt: new Date().toISOString(),
  };
  store.categories.push(cat);
  return serializers.category(cat);
}

function updateCategory(id, body = {}) {
  const cat = findCategory(id);
  if (body.name !== undefined) cat.name = requireString(body.name, 'Category name', { min: 2, max: 60 });
  if (body.description !== undefined) cat.description = optionalString(body.description, 'Description', 300);
  if (body.icon !== undefined) cat.icon = optionalString(body.icon, 'Icon', 30);
  return serializers.category(cat);
}

function deleteCategory(id) {
  const cat = findCategory(id);
  if (store.menuItems.some((i) => i.categoryId === cat.id)) {
    throw conflict('Move or delete the dishes in this category first');
  }
  store.categories = store.categories.filter((c) => c.id !== cat.id);
  return { ok: true, deletedId: cat.id };
}

module.exports = {
  listCategories, listItems, getItem, createItem, updateItem, deleteItem,
  createCategory, updateCategory, deleteCategory, findItem, serializeItem,
};
