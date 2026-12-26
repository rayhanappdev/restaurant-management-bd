// All /api routes for KhabarGhor BD.
const { Router } = require('./router');
const auth = require('../controllers/authController');
const menu = require('../controllers/menuController');
const reservations = require('../controllers/reservationController');
const orders = require('../controllers/orderController');
const reviews = require('../controllers/reviewController');
const stats = require('../controllers/statsController');

const router = new Router();

router.get('/api/health', () => ({ status: 200, body: { ok: true, service: 'khabarghor-bd', time: new Date().toISOString() } }));

router.post('/api/auth/register', auth.register);
router.post('/api/auth/login', auth.login);
router.post('/api/auth/logout', auth.logout);
router.get('/api/auth/me', auth.me);

router.get('/api/categories', menu.listCategories);
router.post('/api/categories', menu.createCategory);
router.put('/api/categories/:id', menu.updateCategory);
router.delete('/api/categories/:id', menu.deleteCategory);

router.get('/api/menu', menu.listItems);
router.get('/api/menu/:id', menu.getItem);
router.post('/api/menu', menu.createItem);
router.put('/api/menu/:id', menu.updateItem);
router.delete('/api/menu/:id', menu.deleteItem);

router.get('/api/reservations/availability', reservations.availability);
router.post('/api/reservations', reservations.create);
router.get('/api/reservations/mine', reservations.mine);
router.get('/api/reservations', reservations.all);
router.patch('/api/reservations/:id/status', reservations.updateStatus);
router.post('/api/reservations/:id/cancel', reservations.cancel);

router.post('/api/orders', orders.create);
router.get('/api/orders/mine', orders.mine);
router.get('/api/orders', orders.all);
router.get('/api/orders/:id', orders.get);
router.patch('/api/orders/:id/status', orders.updateStatus);
router.post('/api/orders/:id/cancel', orders.cancel);

router.get('/api/reviews', reviews.list);
router.post('/api/reviews', reviews.create);
router.delete('/api/reviews/:id', reviews.remove);

router.get('/api/stats/dashboard', stats.dashboard);

module.exports = router;
