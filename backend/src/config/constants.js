// Shared domain constants for KhabarGhor BD.
module.exports = {
  ROLES: ['customer', 'admin'],
  ORDER_STATUSES: ['pending', 'confirmed', 'preparing', 'on-the-way', 'delivered', 'cancelled'],
  // Allowed forward transitions; cancellation is handled separately.
  ORDER_FLOW: {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['preparing', 'cancelled'],
    preparing: ['on-the-way', 'cancelled'],
    'on-the-way': ['delivered'],
    delivered: [],
    cancelled: [],
  },
  PAYMENT_METHODS: ['cod', 'bkash', 'nagad'],
  RESERVATION_STATUSES: ['pending', 'confirmed', 'completed', 'cancelled'],
  // Physical tables by seat size — used for reservation conflict checks.
  TABLES: { 2: 4, 4: 6, 6: 3, 8: 2 },
  RESERVATION_WINDOW_MINUTES: 90,
  OPEN_HOUR: 10,
  CLOSE_HOUR: 22,
  DELIVERY_FEE: 60,
  FREE_DELIVERY_FROM: 1000,
  VAT_RATE: 0.05,
  MAX_CART_QTY: 20,
};
