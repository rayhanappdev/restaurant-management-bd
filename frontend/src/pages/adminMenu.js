// Admin menu management: dish + category CRUD with modal form.
import { api } from '../services/api.js';
import { esc, qs, on } from '../utils/dom.js';
import { taka } from '../utils/format.js';
import { icon } from '../components/icons.js';
import { loading, emptyState, errorState, toast } from '../components/ui.js';

export async function adminMenuSection(root) {
  root.innerHTML = loading('Loading menu…');
  let items; let categories;
  try {
    [{ items }, { categories }] = await Promise.all([api.get('/api/menu'), api.get('/api/categories')]);
  } catch (err) {
    root.innerHTML = errorState(err.message);
    return;
  }

  function render() {
    root.innerHTML = `
      <div class="section-head"><h2>Menu items (${items.length})</h2>
        <button class="btn btn-primary" id="add-dish">${icon('plus', 16)} Add dish</button></div>
      <div class="card table-wrap"><table>
        <thead><tr><th>Dish</th><th>Category</th><th>Price</th><th>Flags</th><th>Available</th><th>Actions</th></tr></thead>
        <tbody>${items.map((i) => `<tr>
          <td><strong>${esc(i.name)}</strong><div class="muted" style="font-size:.85rem">${esc(i.description)}</div></td>
          <td>${esc(i.categoryName)}</td><td>${taka(i.price)}</td>
          <td>${[i.veg && 'Veg', i.spicy && 'Spicy', i.popular && 'Popular'].filter(Boolean).join(', ') || '—'}</td>
          <td><button class="btn btn-ghost btn-sm" data-toggle="${i.id}">${i.available ? 'On menu' : 'Hidden'}</button></td>
          <td><div class="row-actions">
            <button class="btn btn-ghost btn-sm" data-edit="${i.id}">${icon('edit', 14)} Edit</button>
            <button class="btn btn-ghost btn-sm" data-delete="${i.id}">${icon('trash', 14)}</button>
          </div></td></tr>`).join('')}</tbody></table></div>

      <div class="section-head" style="margin-top:2rem"><h2>Categories (${categories.length})</h2>
        <button class="btn btn-ghost" id="add-category">${icon('plus', 16)} Add category</button></div>
      <div class="grid grid-3">${categories.map((c) => `
        <article class="card"><h3>${esc(c.name)}</h3><p class="muted">${esc(c.description)}</p>
          <p><strong>${c.itemCount}</strong> dishes</p>
          <button class="btn btn-ghost btn-sm" data-delete-cat="${c.id}">${icon('trash', 14)} Delete</button>
        </article>`).join('') || emptyState('No categories')}</div>
      <div id="modal-root"></div>`;

    qs('#add-dish', root).addEventListener('click', () => dishModal(null));
    qs('#add-category', root).addEventListener('click', categoryModal);
    on(root, '[data-edit]', 'click', (e) => dishModal(items.find((i) => i.id === Number(e.currentTarget.dataset.edit))));
    on(root, '[data-toggle]', 'click', async (e) => {
      const item = items.find((i) => i.id === Number(e.currentTarget.dataset.toggle));
      try {
        const { item: updated } = await api.put(`/api/menu/${item.id}`, { available: !item.available });
        Object.assign(item, updated);
        toast(`${item.name} is now ${item.available ? 'on the menu' : 'hidden'}`);
        render();
      } catch (err) { toast(err.message, 'error'); }
    });
    on(root, '[data-delete]', 'click', async (e) => {
      const id = Number(e.currentTarget.dataset.delete);
      if (!confirm('Delete this dish from the menu?')) return;
      try {
        await api.delete(`/api/menu/${id}`);
        items = items.filter((i) => i.id !== id);
        toast('Dish deleted');
        render();
      } catch (err) { toast(err.message, 'error'); }
    });
    on(root, '[data-delete-cat]', 'click', async (e) => {
      const id = Number(e.currentTarget.dataset.deleteCat);
      if (!confirm('Delete this category?')) return;
      try {
        await api.delete(`/api/categories/${id}`);
        categories = categories.filter((c) => c.id !== id);
        toast('Category deleted');
        render();
      } catch (err) { toast(err.message, 'error'); }
    });
  }

  function closeModal() { qs('#modal-root', root).innerHTML = ''; }

  function dishModal(item) {
    const modalRoot = qs('#modal-root', root);
    modalRoot.innerHTML = `<div class="modal-backdrop"><div class="modal">
      <div class="modal-head"><h2>${item ? 'Edit dish' : 'Add dish'}</h2>
        <button class="icon-btn" data-close aria-label="Close">${icon('x')}</button></div>
      <form id="dish-form">
        <div class="field"><label for="d-name">Dish name</label>
          <input id="d-name" required value="${esc(item ? item.name : '')}" /></div>
        <div class="form-row">
          <div class="field"><label for="d-price">Price (৳)</label>
            <input id="d-price" type="number" min="1" required value="${item ? item.price : ''}" /></div>
          <div class="field"><label for="d-category">Category</label>
            <select id="d-category">${categories.map((c) =>
              `<option value="${c.id}" ${item && item.categoryId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
        </div>
        <div class="form-row">
          <div class="field"><label for="d-prep">Prep minutes</label>
            <input id="d-prep" type="number" min="1" max="180" value="${item ? item.prepMinutes : 15}" /></div>
          <div class="field"><label>Flags</label><div class="checkbox-row">
            <label><input type="checkbox" id="d-veg" ${item && item.veg ? 'checked' : ''} /> Veg</label>
            <label><input type="checkbox" id="d-spicy" ${item && item.spicy ? 'checked' : ''} /> Spicy</label>
            <label><input type="checkbox" id="d-popular" ${item && item.popular ? 'checked' : ''} /> Popular</label>
            <label><input type="checkbox" id="d-available" ${!item || item.available ? 'checked' : ''} /> Available</label>
          </div></div>
        </div>
        <div class="field"><label for="d-desc">Description</label>
          <textarea id="d-desc" rows="3">${esc(item ? item.description : '')}</textarea></div>
        <button class="btn btn-primary btn-block" type="submit">${item ? 'Save changes' : 'Add dish'}</button>
      </form></div></div>`;
    on(modalRoot, '[data-close]', 'click', closeModal);
    qs('#dish-form', modalRoot).addEventListener('submit', async (e) => {
      e.preventDefault();
      const body = {
        name: qs('#d-name', modalRoot).value,
        price: Number(qs('#d-price', modalRoot).value),
        categoryId: Number(qs('#d-category', modalRoot).value),
        prepMinutes: Number(qs('#d-prep', modalRoot).value),
        description: qs('#d-desc', modalRoot).value,
        veg: qs('#d-veg', modalRoot).checked,
        spicy: qs('#d-spicy', modalRoot).checked,
        popular: qs('#d-popular', modalRoot).checked,
        available: qs('#d-available', modalRoot).checked,
      };
      try {
        if (item) {
          const { item: updated } = await api.put(`/api/menu/${item.id}`, body);
          Object.assign(item, updated);
          toast('Dish updated');
        } else {
          const { item: created } = await api.post('/api/menu', body);
          items.unshift(created);
          toast('Dish added to the menu');
        }
        closeModal();
        render();
      } catch (err) { toast(err.message, 'error'); }
    });
  }

  function categoryModal() {
    const modalRoot = qs('#modal-root', root);
    modalRoot.innerHTML = `<div class="modal-backdrop"><div class="modal">
      <div class="modal-head"><h2>Add category</h2>
        <button class="icon-btn" data-close aria-label="Close">${icon('x')}</button></div>
      <form id="category-form">
        <div class="field"><label for="c-name">Category name</label><input id="c-name" required /></div>
        <div class="field"><label for="c-desc">Description</label><textarea id="c-desc" rows="2"></textarea></div>
        <button class="btn btn-primary btn-block" type="submit">Add category</button>
      </form></div></div>`;
    on(modalRoot, '[data-close]', 'click', closeModal);
    qs('#category-form', modalRoot).addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const { category } = await api.post('/api/categories', {
          name: qs('#c-name', modalRoot).value, description: qs('#c-desc', modalRoot).value,
        });
        categories.push({ ...category, itemCount: 0 });
        toast('Category added');
        closeModal();
        render();
      } catch (err) { toast(err.message, 'error'); }
    });
  }

  render();
}
