// Serializers: shape API responses and never leak password hashes.
function user(u) {
  return { id: u.id, name: u.name, email: u.email, phone: u.phone || '', role: u.role, createdAt: u.createdAt };
}
function category(c) {
  return { id: c.id, name: c.name, description: c.description, icon: c.icon };
}
function menuItem(item, categoryName, rating) {
  return {
    id: item.id, categoryId: item.categoryId, categoryName: categoryName || '',
    name: item.name, price: item.price, description: item.description,
    veg: item.veg, spicy: item.spicy, prepMinutes: item.prepMinutes,
    popular: item.popular, available: item.available,
    rating: rating ? rating.average : null, reviewCount: rating ? rating.count : 0,
  };
}
function reservation(r) {
  return { ...r };
}
function order(o) {
  return { ...o };
}
function review(r, userName, itemName) {
  return { id: r.id, userId: r.userId, userName: userName || 'Guest', menuItemId: r.menuItemId, itemName: itemName || null, rating: r.rating, comment: r.comment, createdAt: r.createdAt };
}
module.exports = { user, category, menuItem, reservation, order, review };
