# Saaradhi Restaurant Platform

Full-featured restaurant platform with online ordering, table reservations, and banquet/event management.

---

## Architecture

Three independent Node projects — no monorepo tooling:

```
saaradhihotels/
  server/    → Node.js + Express + TypeScript + MongoDB REST API + Socket.IO
  client/    → React + TypeScript + MUI + React Query  (customer app, port 5173)
  admin/     → React + TypeScript + MUI + React Query  (staff dashboard, port 5174)
```

### Stack

| Layer | Choice |
|---|---|
| Backend | Express + TypeScript + Mongoose |
| Auth | JWT in HttpOnly cookies (access 15 min, refresh 30 days) |
| Validation | Zod |
| Real-time | Socket.IO |
| Frontend | React 18 + React Router 6 + TanStack Query v5 + MUI v5 |
| Global state | Zustand (auth + cart) |
| Charts (admin) | Recharts |

**Brand:** Primary `#6B1315`, Accent/headings `#F4C811`

---

## Prerequisites

- Node.js 18+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or set `MONGO_URI` in `server/.env`

---

## Quick Start

### 1. Server

```bash
cd server
cp .env.example .env          # edit secrets + MONGO_URI
npm install
npm run seed                  # seeds admin user, menu, tables, banquet halls
npm run dev                   # http://localhost:5000
```

Seeded admin: `admin@saaradhi.in` / `Admin@1234`

### 2. Customer App

```bash
cd client
cp .env.example .env
npm install
npm run dev                   # http://localhost:5173
```

### 3. Admin Dashboard

```bash
cd admin
cp .env.example .env
npm install
npm run dev                   # http://localhost:5174
```

---

## Environment Variables

### server/.env

| Var | Default | Notes |
|---|---|---|
| `MONGO_URI` | `mongodb://127.0.0.1:27017/saaradhi` | |
| `JWT_ACCESS_SECRET` | — | Change in production |
| `JWT_REFRESH_SECRET` | — | Change in production |
| `CLIENT_ORIGIN` | `http://localhost:5173` | |
| `ADMIN_ORIGIN` | `http://localhost:5174` | |
| `PAYMENT_GATEWAY` | `STUB` | Set to `RAZORPAY` when ready |
| `DEFAULT_GST_PERCENT` | `5` | |
| `LOG_LEVEL` | `info` | |

### client/.env / admin/.env

| Var | Description |
|---|---|
| `VITE_API_BASE_URL` | `/api/v1` (proxied via Vite in dev) |
| `VITE_SOCKET_URL` | `http://localhost:5000` |

---

## API Structure

All endpoints under `/api/v1`. Key routes:

- `POST /auth/register` `POST /auth/login` `POST /auth/logout`
- `GET /menu/categories` `GET /menu/items?categorySlug=&search=&isVeg=`
- `POST /orders` `GET /orders` `GET /orders/:id`
- `GET /reservations/availability` `POST /reservations`
- `GET /banquets/halls` `POST /banquets/quote` `POST /banquets/bookings`
- `POST /coupons/validate`
- `POST /payments/order` `POST /payments/webhook`
- `GET /settings/public`
- `/admin/*` — all admin routes (authenticated, RBAC)

Full source: `server/src/routes/`

---

## Features

### Customer App
Menu browse (category/veg/search) → Item detail (variants, add-ons) → Cart → Multi-step Checkout (type, delivery, review+pay) → Live order status (Socket.IO) · Table reservations · Banquet hall browse + quote + booking · Account (profile, addresses, loyalty tier)

### Admin Dashboard
**Dashboard** KPIs + live order/reservation/banquet snapshot  
**Menu** CRUD categories & items, toggle availability  
**Orders** List + status update  
**Kitchen Board** 4-column KOT Kanban, auto-refresh 15s  
**Reservations + Waitlist** List/filter, assign tables, waitlist management  
**Floor Plan** Visual zone map (free/reserved/occupied), add/remove tables  
**Banquets** Halls, packages, bookings pipeline, inquiry pipeline (with checklist)  
**Coupons** Full CRUD with validity/usage limits  
**Customers** Search + full profile (orders, reservations, banquets, reviews)  
**Reports** Revenue line chart, top items bar/pie, no-show rate, banquet revenue (Recharts)  
**Settings** Restaurant info, tax/charges, toggles, reservation config, loyalty config  
**RBAC** Sidebar + routes gated by role (ADMIN/MANAGER/KITCHEN_STAFF/FRONT_DESK/DELIVERY_STAFF)

---

## DB Backup

```bash
mongodump --uri="mongodb://127.0.0.1:27017/saaradhi" --out=./backup/$(date +%Y%m%d)
mongorestore --uri="mongodb://127.0.0.1:27017/saaradhi" ./backup/<date>/saaradhi
```

---

## Production Build

```bash
cd server && npm run build && node dist/index.js
cd client && npm run build           # serve dist/ from static host
cd admin && npm run build            # serve dist/ from static host
```

In production: set `NODE_ENV=production`, use real MongoDB Atlas URI, real JWT secrets, real Razorpay keys.
