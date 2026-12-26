# KhabarGhor BD — Restaurant Management System

A complete restaurant management system for a Bangladeshi restaurant: online menu,
cart checkout, table reservations, order tracking, customer reviews and a separate
admin console with dashboard statistics. Built with a **zero-dependency Node.js
backend** (no `npm install` needed) and a **vanilla JavaScript SPA frontend**.

**Author:** Md Rabbi Rayhan

## Features

### Customer side
- **Menu browsing** — 24 seeded Bangladeshi dishes (kacchi biryani, tehari, fuchka,
  chotpoti, kebabs, borhani, mishti doi…) across 6 categories, with search,
  category filters, veg/spicy filters and price sorting. Prices in BDT (৳).
- **Cart & checkout** — slide-in cart drawer, quantity controls, delivery fee
  (free over ৳1,000), 5% VAT, payment by Cash on Delivery / bKash / Nagad.
- **Order tracking** — status timeline: pending → confirmed → preparing →
  on the way → delivered, with timestamps and cancellation for pending orders.
- **Table reservations** — date/time/guests/table size with real availability
  conflict checks (90-minute windows against physical table counts).
- **Reviews** — star ratings and comments per dish or for the restaurant,
  with average ratings shown on the menu.
- **Accounts** — register/login with scrypt password hashing and token sessions.
- **Dark/light theme**, toasts, and empty/loading/error states throughout.

### Admin console (separate from the storefront)
- **Dashboard** — revenue today/total, orders, reservations, average rating,
  7-day revenue chart (SVG), popular dishes, orders by status.
- **Menu management** — dish and category CRUD, availability toggle.
- **Order management** — filter by status, move orders through the kitchen flow.
- **Reservation management** — confirm, complete or cancel bookings.
- **Review moderation** — delete inappropriate reviews.

## Tech stack

- **Backend:** Node.js (`node:http`, `node:crypto` scrypt, `node:test`) — zero dependencies
- **Frontend:** Vanilla JavaScript ES modules, hash router, CSS custom properties (dark/light)
- **Data:** In-memory store with seeded demo data (swap for a database in production)

## Demo accounts

> Demo data only — change these before any real deployment.

| Role     | Email                    | Password   |
|----------|--------------------------|------------|
| Admin    | `admin@khabarghor.bd`    | `demo1234` |
| Customer | `customer@khabarghor.bd` | `demo1234` |

## How to run

```bash
cd backend
node server.js
# Open http://127.0.0.1:4173
```

The backend serves both the JSON API (`/api/...`) and the frontend.
Optional config: copy `.env.example` values into your environment
(`PORT`, `HOST`, `SESSION_TTL_HOURS`, `DEMO_PASSWORD`).

Run the backend test suite (28 tests):

```bash
cd backend
node --test tests/*.test.js
```

## API overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` · `/api/auth/login` · `/api/auth/logout` | Auth |
| GET | `/api/auth/me` | Current user |
| GET | `/api/categories` · `/api/menu?q=&categoryId=&veg=&spicy=&sort=` | Public menu |
| POST/PUT/DELETE | `/api/menu`, `/api/categories` | Admin menu CRUD |
| POST | `/api/reservations` | Book a table |
| GET | `/api/reservations/mine` · `/api/reservations/availability?date=` | My bookings / availability |
| PATCH | `/api/reservations/:id/status` | Admin confirm/complete/cancel |
| POST | `/api/orders` | Checkout |
| GET | `/api/orders/mine` · `/api/orders/:id` | My orders / tracking |
| PATCH | `/api/orders/:id/status` | Admin order flow |
| GET/POST/DELETE | `/api/reviews` | Reviews |
| GET | `/api/stats/dashboard` | Admin dashboard stats |

## Project structure

```
restaurant-management-bd/
├── README.md
├── LICENSE
├── .gitignore
├── .env.example
├── backend/
│   ├── package.json
│   ├── server.js                 # HTTP server: API + static frontend
│   ├── src/
│   │   ├── config/               # env.js, constants.js
│   │   ├── utils/                # errors, http, security, validate, dates
│   │   ├── data/seed.js          # demo users, 24 dishes, sample data
│   │   ├── models/               # in-memory store, serializers
│   │   ├── middleware/           # auth, cors, errorHandler
│   │   ├── services/             # auth, menu, reservation, order, review, stats
│   │   ├── controllers/          # thin HTTP controllers
│   │   └── routes/               # tiny :param router + route table
│   └── tests/                    # node:test suites (28 tests)
└── frontend/
    ├── index.html
    └── src/
        ├── app.js                # shell + hash router
        ├── components/           # icons, ui, charts, cartDrawer
        ├── pages/                # home, menu, checkout, reservations,
        │                         # orders, auth, admin, adminMenu
        ├── services/             # api client, state (session/cart/theme)
        ├── styles/               # base, layout, components, pages, console
        └── utils/                # dom, format
```

## License

MIT — see [LICENSE](LICENSE).
