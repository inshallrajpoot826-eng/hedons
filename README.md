# HEDONS — Men's Fashion E-Commerce

A complete full-stack e-commerce system for HEDONS, a men's fashion brand for Pakistan:
customer storefront, cart, wishlist, checkout, orders, coupons, and a real admin panel
for product/inventory/order/customer management — backed by a real database, not mock data.

```
hedons/
  backend/    Node.js + Express + MongoDB API
  frontend/   React + Vite + Tailwind storefront + admin panel
```

Read `backend/README.md` and `frontend/README.md` for setup details on each half.
This file covers running the whole thing locally and deploying it for real, for free.

## What's real vs. what to add next

This is a working full-stack build, not a mockup:
- Products, categories, orders, customers, and stock all live in MongoDB.
- Adding a product in `/admin` makes it appear on the storefront immediately.
- Placing an order decrements the exact variant's stock inside a database transaction
  — two customers can't both buy the last unit.
- Out-of-stock size/color combinations are disabled in the size selector automatically.
- Order status changes in `/admin` are reflected the next time the customer loads that order.
- All prices, discounts, and totals are recalculated server-side at checkout; nothing
  from the browser is trusted for money math.

Deliberately kept for a v1, as the original brief asked for:
- **Payment method:** Cash on Delivery only. The `Order.paymentMethod` field and the
  checkout flow are structured so an online gateway (JazzCash/EasyPaisa/Stripe) can be
  added later as a second option without restructuring orders.
- **Email:** password reset returns a token directly in the API response instead of
  sending a real email, since no SMTP/email provider is configured. Swap in a provider
  (Resend, SendGrid, etc.) in `backend/controllers/authController.js` when ready.
- **Images:** product photo uploads are stored on the backend server's local disk via
  `/api/upload`. This works for a single-instance deployment (Render/Railway free tier)
  but will not persist across redeploys/restarts on most free hosts. For a production
  store, swap the multer disk storage in `backend/routes/uploadRoutes.js` for an
  S3-compatible bucket (Cloudflare R2 has a generous free tier) — the rest of the app
  only ever deals with image URLs, so this is a contained change.

## Audit & Fix Log (this revision)

This revision was a full audit pass on the existing codebase, not a rewrite. Real bugs
found and fixed, in priority order:

**Critical (database/checkout correctness)**
- Product slugs were silently regenerating on *every* `save()` — including every order
  placement and every admin stock adjustment — because a `pre('validate')` hook wasn't
  guarded against re-running on unrelated updates. This meant a product's public URL
  could change every time someone bought it. Fixed: slug now only (re)generates on
  creation or an actual name change.
- Stock-manipulation exploit: `POST /api/cart` didn't validate that `quantity` was a
  positive integer. A crafted negative quantity could increase stock and produce a
  negative order total at checkout. Fixed with validation at both the cart-mutation
  endpoints and again at order placement (defense-in-depth).
- MongoDB filter bug: filtering the shop by size *and* color as two separate
  `variants.x` conditions matched if any variant had that size and any *other* variant
  had that color — not necessarily the same variant. Fixed with `$elemMatch`.
- Order numbers switched from a random-suffix scheme (small but real collision risk)
  to an atomic MongoDB counter producing sequential `HED-2026-000001`-style numbers.

**Security**
- Added rate limiting to coupon validation and order placement (previously only
  login/register/forgot-password were protected against abuse).

**Admin-configurability (was hardcoded, now editable from `/admin/settings`)**
- Shipping fee, free-shipping threshold, announcement bar text, WhatsApp number,
  store contact details, return policy text, social links, low-stock threshold.
- Checkout's shipping calculation now reads these from the database instead of a
  hardcoded constant.

**New features implemented (backend + admin panel + customer-facing UI)**
- Product reviews — restricted to customers with a qualifying order for that product
  (checked server-side against the database, never trusted from the client), with
  admin moderation (hide/delete).
- Returns & exchanges — customer can request one per delivered order item from the
  order detail page; admin manages status (`Requested → Approved/Rejected → Received →
  Completed`) from `/admin/returns`.
- Floating WhatsApp button — renders only when a number is configured in Settings, so
  it never links to a fake/placeholder number.
- Business pages: About, Contact, FAQ, Size Guide, Shipping/Return/Privacy/Terms —
  all built. Shipping and return-policy pages pull real numbers from Settings; About/
  Privacy/Terms are clearly marked placeholder copy rather than invented facts, per
  the instruction not to fabricate brand history, addresses, or legal text.
- Image storage: added an optional S3-compatible storage path (works with Cloudflare
  R2's free tier) that activates via env vars, falling back to local disk for
  development — with the local-disk persistence limitation now documented instead of
  silently losing images on redeploy.
- Basic SEO: per-page `<title>`/meta description/Open Graph tags via a small
  dependency-free hook (`useSEO`), plus `robots.txt` and a static `sitemap.xml`
  (the sitemap only covers fixed routes — product/category URLs are database-driven
  and would need a small generator script for a real launch, not included here).

**Mobile**
- The admin sidebar was a fixed 220px CSS grid column with zero responsive handling —
  broken on any phone-width screen. Replaced with a proper collapsible top drawer
  below the `md` breakpoint, matching the storefront's existing mobile nav pattern.

**Honesty check, as requested:** I have not been able to run `npm install` or boot
either the frontend or backend in this environment (no network access). Everything
above was verified with `node --check` syntax validation across every backend file,
a bracket-balance sweep across every frontend file, and a manual cross-check of every
frontend API call against its backend route (confirmed each `api.get/post/put/patch/
delete` path — including all new Reviews/Returns/Settings calls — matches a real
mounted route). That is real verification of *structural* correctness; it is not the
same as a live end-to-end run, which you'll want to do locally before deploying.

Not yet done, called out explicitly rather than silently skipped: a full line-by-line
mobile responsiveness pass beyond the admin sidebar (the storefront pages already use
responsive Tailwind classes throughout, but haven't been re-verified page-by-page this
round); dynamic sitemap generation; email/SMS order-status notifications (the code has
clean integration points, per your instruction not to fake an unconfigured provider,
but no provider is wired in).



Terminal 1:
```bash
cd backend
npm install
cp .env.example .env   # then edit MONGO_URI to point at a MongoDB Atlas free cluster
npm run seed
npm run dev
```

Terminal 2:
```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:5000/api
npm run dev
```

Visit `http://localhost:5173`. Log in with the seeded demo accounts (printed by the
seed script, also listed on the login page):
- Admin: `admin@hedons.pk` / `Hedons@Admin123` → `/admin`
- Customer: `customer@hedons.pk` / `Hedons@Customer123`

The seed script also creates default store settings (shipping fee, announcement bar,
etc.) — edit them at `/admin/settings`, including adding your real WhatsApp number
(the floating WhatsApp button stays hidden until you do).

## Deploying for Real (free tier, public URL)

You need three pieces: a database, a backend host, a frontend host.

### 1. Database — MongoDB Atlas
1. Create a free account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. Create a free M0 cluster.
3. Database Access → add a user with a strong password.
4. Network Access → allow access from anywhere (`0.0.0.0/0`) for simplicity, or
   restrict to your host's IPs later.
5. Copy the connection string — this is your `MONGO_URI`.

### 2. Backend — Render (or Railway)
1. Push this project to a GitHub repo.
2. Render → New → Web Service → connect your repo → root directory `backend`.
3. Build command: `npm install`. Start command: `npm start`.
4. Add env vars: `MONGO_URI`, `JWT_SECRET` (generate a long random string), `NODE_ENV=production`,
   `CLIENT_URL` (fill this in after step 3 below), `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`.
5. Deploy. You'll get something like `https://hedons-api.onrender.com`.
6. Seed production data: temporarily point your **local** `backend/.env`'s `MONGO_URI`
   at the same Atlas cluster and run `npm run seed` once from your machine (or use
   Render's built-in shell).

### 3. Frontend — Vercel (or Netlify)
1. Vercel → New Project → import the same repo → root directory `frontend`.
2. Framework: Vite. Build command `npm run build`, output `dist`.
3. Env var: `VITE_API_URL=https://hedons-api.onrender.com/api` (your Render URL + `/api`).
4. Deploy. You'll get something like `https://hedons.vercel.app`.
5. Go back to Render, set the backend's `CLIENT_URL` to `https://hedons.vercel.app`,
   and redeploy the backend so CORS allows requests from it.

Your store is now live at:
- Customer: `https://hedons.vercel.app`
- Admin: `https://hedons.vercel.app/admin`

### 4. Connecting `hedons.pk` (or any purchased domain) later
- Buy the domain from any registrar.
- In Vercel: Project → Settings → Domains → add `hedons.pk` (and/or `shop.hedons.pk`),
  then update your DNS records at the registrar as Vercel instructs (usually a CNAME or A record).
- Update the backend's `CLIENT_URL` to include the new domain, redeploy.
- No code changes needed — `/admin` keeps working at `hedons.pk/admin`.

Hand the Vercel URL (or the final domain) to the business owner — they don't need
this codebase, Claude, or your laptop day-to-day. They log into `/admin` and manage
products, stock, and orders themselves from there.

## Manual Test Checklist

**Customer flow:** register → log in → browse/filter shop → open a product → pick
size/color → add to cart → change quantity → checkout → place COD order → view order →
watch status update after an admin change.

**Admin flow:** log in as admin → dashboard loads real numbers → add a product with
variant stock → confirm it appears on the storefront → place a test order as the
customer account → confirm the admin sees it and the relevant variant's stock dropped →
change order status → confirm the customer's order page reflects it.

**Edge cases to check:** selecting an out-of-stock size/color (should be disabled),
applying an invalid or expired coupon code, trying `/admin` while logged out or logged
in as a customer (should redirect), and the mobile menu/layout on a narrow viewport.
