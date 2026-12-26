const { test } = require('node:test');
const assert = require('node:assert/strict');
const { fresh } = require('./helpers');
const menu = require('../src/services/menuService');

test('seed menu has 24 dishes across 6 categories', () => {
  fresh();
  assert.equal(menu.listItems({}).length, 24);
  assert.equal(menu.listCategories().length, 6);
});

test('menu search and filters work', () => {
  fresh();
  assert.ok(menu.listItems({ q: 'biryani' }).some((i) => i.name.includes('Biryani')));
  assert.ok(menu.listItems({ veg: 'true' }).every((i) => i.veg));
  assert.ok(menu.listItems({ spicy: 'true' }).every((i) => i.spicy));
  assert.ok(menu.listItems({ categoryId: 3 }).every((i) => i.categoryId === 3));
});

test('menu sort by price ascending', () => {
  fresh();
  const items = menu.listItems({ sort: 'price-asc' });
  for (let i = 1; i < items.length; i += 1) assert.ok(items[i].price >= items[i - 1].price);
});

test('admin can create, update and delete a dish', () => {
  fresh();
  const created = menu.createItem({ name: 'Test Dish', price: 199, categoryId: 1, description: 'Tasty' });
  assert.equal(created.price, 199);
  const updated = menu.updateItem(created.id, { price: 249, available: false });
  assert.equal(updated.price, 249);
  assert.equal(updated.available, false);
  menu.deleteItem(created.id);
  assert.throws(() => menu.getItem(created.id), /not found/);
});

test('menu validation rejects bad price and unknown category', () => {
  fresh();
  assert.throws(() => menu.createItem({ name: 'Bad', price: 0, categoryId: 1 }), /Price/);
  assert.throws(() => menu.createItem({ name: 'Bad Dish', price: 100, categoryId: 999 }), /Category not found/);
  assert.throws(() => menu.createItem({ price: 100, categoryId: 1 }), /Dish name/);
});

test('category CRUD with duplicate and non-empty guards', () => {
  fresh();
  const cat = menu.createCategory({ name: 'Specials', description: 'Chef specials' });
  assert.throws(() => menu.createCategory({ name: 'specials' }), /already exists/);
  assert.throws(() => menu.deleteCategory(1), /dishes in this category/);
  menu.deleteCategory(cat.id);
  assert.equal(menu.listCategories().length, 6);
});
