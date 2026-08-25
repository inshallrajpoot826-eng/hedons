# HEDONS API (Backend)

Node.js + Express + MongoDB backend for the HEDONS men's fashion e-commerce store.

## Stack
- Express.js
- MongoDB + Mongoose
- JWT auth (httpOnly cookie + Bearer fallback) with bcrypt password hashing
- Multer for local product image uploads

## Local Setup

```bash
cd backend
npm install
cp .env.example .env
# edit .env with your MongoDB URI and a real JWT secret
npm run seed        # creates categories, 20 demo products, coupons, demo accounts
npm run dev          # starts on http://localhost:5000
```

Demo accounts created by the seed script (also printed in your terminal):
- **Admin:** `admin@hedons.pk` / `Hedons@Admin123`
- **Customer:** `customer@hedons.pk` / `Hedons@Customer123`

To wipe all data: `npm run seed:destroy`

## Environment Variables

See `.env.example`. Required:
- `MONGO_URI` — MongoDB Atlas (or local, **must be a replica set** — Atlas is one by
  default; a bare standalone `mongod` will NOT support the transactions used at checkout)
- `JWT_SECRET` — long random string, never commit this
- `CLIENT_URL` — your deployed frontend origin(s), comma-separated
- `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` — used only by the seed script
- `STORAGE_*` — optional. Leave unset to use local disk (dev only, not persisted across
  redeploys on most free hosts). Set all of `STORAGE_ENDPOINT`, `STORAGE_BUCKET`,
  `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY`, `STORAGE_PUBLIC_URL` to use
  S3-compatible cloud storage (e.g. Cloudflare R2's free tier) instead.

## API Overview

| Area | Routes |
|---|---|
| Auth | `/api/auth/register`, `/login`, `/logout`, `/me`, `/profile`, `/change-password`, `/addresses`, `/forgot-password`, `/reset-password/:token` |
| Products | `/api/products` (search/filter/sort), `/api/products/:slug`, admin CRUD at same base + `/admin/all`, `/:id/stock`, `/:id/stock-history` |
| Categories | `/api/categories` (admin CRUD) |
| Cart | `/api/cart` (full CRUD, stock-validated) |
| Wishlist | `/api/wishlist`, `/:productId/move-to-cart` |
| Orders | `/api/orders` (place/list), `/:id`, admin: `/admin/all`, `/:id/status` |
| Coupons | `/api/coupons/validate`, admin CRUD |
| Reviews | `/api/reviews/product/:productId`, `POST /` (verified-purchase only), admin: `/admin/all`, `/:id/hide`, `/:id` |
| Returns/Exchanges | `/api/returns` (create/list own), admin: `/admin/all`, `/:id/status` |
| Settings | `GET /api/settings` (public), `PUT /api/settings` (admin) — shipping fee, WhatsApp number, announcement bar, etc. |
| Admin | `/api/admin/dashboard`, `/inventory`, `/customers`, `/customers/:id/status` |
| Upload | `POST /api/upload` (admin, multipart `images` field) |

## Security notes
- Prices, discounts, shipping and stock are **always** recalculated server-side at checkout — the frontend cart total is never trusted.
- Order placement runs inside a MongoDB transaction so two simultaneous orders can never oversell the same variant.
- Passwords are hashed with bcrypt; JWTs are short-lived and stored in an httpOnly cookie.
- `express-mongo-sanitize` and `helmet` are enabled; auth endpoints are rate-limited.

## Deployment (Render — free tier)

1. Push this `backend/` folder to its own GitHub repo (or a subfolder of a monorepo).
2. On [render.com](https://render.com) → New → Web Service → connect the repo.
3. Root directory: `backend` (if monorepo).
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variables from `.env.example` in the Render dashboard (use your real `MONGO_URI`, a strong `JWT_SECRET`, and `CLIENT_URL` set to your deployed frontend URL once you have it).
7. Deploy. Render gives you a URL like `https://hedons-api.onrender.com`.
8. Run the seed script once, from your local machine, pointed at the production `MONGO_URI` (set it temporarily in your local `.env` and run `npm run seed`), or use Render's shell tab.

Railway works the same way and is a solid alternative.
