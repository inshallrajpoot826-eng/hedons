# HEDONS Storefront (Frontend)

React + Vite + Tailwind CSS storefront and admin panel for HEDONS.

## Local Setup

```bash
cd frontend
npm install
cp .env.example .env
# set VITE_API_URL to your backend, e.g. http://localhost:5000/api
npm run dev      # http://localhost:5173
```

Make sure the backend is running and seeded first (see `backend/README.md`).

## Structure

```
src/
  components/   Navbar, Footer, ProductCard, route guards
  context/      Auth, Cart, Wishlist, Toast (global state)
  pages/        customer-facing pages
  pages/admin/  admin dashboard + management pages
  services/     axios instance (services/api.js)
```

## Admin Panel

Visit `/admin` after logging in with the seeded admin account
(`admin@hedons.pk` / `Hedons@Admin123`). From there the owner can, without
touching code: add products with per-variant stock, manage categories,
adjust inventory, process orders, manage customers, and create coupons.

## Deployment (Vercel — free tier)

1. Push `frontend/` to GitHub (its own repo, or a subfolder of a monorepo).
2. On [vercel.com](https://vercel.com) → New Project → import the repo.
3. Root directory: `frontend` (if monorepo).
4. Framework preset: Vite. Build command `npm run build`, output directory `dist`.
5. Add environment variable `VITE_API_URL` = your deployed backend URL + `/api`
   (e.g. `https://hedons-api.onrender.com/api`).
6. Deploy. Vercel gives you a URL like `https://hedons.vercel.app`.
7. Go back to your **backend** environment variables and set `CLIENT_URL` to this
   Vercel URL, then redeploy the backend so CORS allows it.

Netlify works the same way (build command `npm run build`, publish directory `dist`).

## Connecting a real domain later

Once you own `hedons.pk` (or similar):
- In Vercel/Netlify, add the custom domain under Project Settings → Domains,
  point your domain's DNS at the value they give you.
- Update the backend's `CLIENT_URL` to the new domain.
- The admin panel remains reachable at `https://yourdomain.com/admin` automatically —
  it's just a route inside this same app, not a separate deployment.
