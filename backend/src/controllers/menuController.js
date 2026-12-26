const menuService = require('../services/menuService');
const { requireAdmin } = require('../middleware/auth');

module.exports = {
  listCategories: () => ({ status: 200, body: { categories: menuService.listCategories() } }),
  createCategory: (ctx) => { requireAdmin(ctx.req); return { status: 201, body: { category: menuService.createCategory(ctx.body) } }; },
  updateCategory: (ctx) => { requireAdmin(ctx.req); return { status: 200, body: { category: menuService.updateCategory(ctx.params.id, ctx.body) } }; },
  deleteCategory: (ctx) => { requireAdmin(ctx.req); return { status: 200, body: menuService.deleteCategory(ctx.params.id) }; },
  listItems: (ctx) => ({ status: 200, body: { items: menuService.listItems(ctx.query) } }),
  getItem: (ctx) => ({ status: 200, body: { item: menuService.getItem(ctx.params.id) } }),
  createItem: (ctx) => { requireAdmin(ctx.req); return { status: 201, body: { item: menuService.createItem(ctx.body) } }; },
  updateItem: (ctx) => { requireAdmin(ctx.req); return { status: 200, body: { item: menuService.updateItem(ctx.params.id, ctx.body) } }; },
  deleteItem: (ctx) => { requireAdmin(ctx.req); return { status: 200, body: menuService.deleteItem(ctx.params.id) }; },
};
