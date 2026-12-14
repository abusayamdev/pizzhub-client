# PizzaHub — Pizza Ordering & Delivery Platform

A role-based pizza ordering platform where customers discover local pizza
shops and order from their menus, vendors (restaurants) publish menu items
and manage incoming orders, and admins manage users, review menu items and
monitor subscription transactions.

**Live site:** _(add your deployed Vercel URL here after deployment)_
**Client repository:** https://github.com/abusayamdev/pizzhub-client
**Server repository:** https://github.com/abusayamdev/pizzahub-server-main

## Features

### Customers

- Browse, search, filter (category / location) and sort menu items by price
- Item details page with photo gallery and vendor info
- Place orders with delivery date, address and a special-instructions message
- Track order status (pending → accepted / rejected / cancelled) with a timeline
- Cancel pending orders from My Orders
- Update name and profile photo

### Vendors (restaurants)

- Dashboard overview with item/order counts, subscription status and charts
- Add menu items with ImgBB photo uploads (new items start as *pending*)
- Free plan: up to 3 published items · Premium: unlimited, badge + homepage featuring
- Update, pause/resume and delete own items
- Accept or reject incoming customer orders (once, while pending)
- Upgrade to Premium with Stripe Checkout (activated by webhook)
- Update restaurant profile and business name

### Admins

- Overview totals: users, vendors, customers, menu items, pending items, transactions
- Manage users: search, role filter, **change any user's role**, block/unblock, delete
- Review menu items: approve / reject / pause, search and filter, delete
- View subscription transactions (read-only)

## Tech stack

| Area | Technology |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| UI | shadcn/ui components, Lucide icons, Framer Motion animations, Recharts |
| Auth | Better Auth (email/password + Google OAuth), MongoDB adapter |
| Backend | Express.js (separate repo), MongoDB driver |
| Database | MongoDB Atlas — Better Auth collections + `menuItems`, `orders`, `transactions` |
| Payment | Stripe Checkout with webhook verification |
| Images | ImgBB uploads for menu item photos (and optional profile photos) |

**Client npm packages:** `next`, `react`, `react-dom`, `better-auth`,
`@better-auth/mongo-adapter`, `mongodb`, `lucide-react`, `framer-motion`,
`recharts`, `next-themes`, `sonner`, `class-variance-authority`, `cn`,
`@base-ui/react`, `tw-animate-css`, `shadcn` (CLI-generated components).

**Server npm packages:** `express`, `cors`, `dotenv`, `mongodb`, `stripe`.

## How the challenge requirements are built

**Advanced search & sorting** — `GET /menu-items` builds the MongoDB query
from query parameters on the server: `search` (regex on item name),
`category` and `location` filters, and `sort=price-asc` / `sort=price-desc`
for price ordering. Only `approved` items are ever returned publicly.

**Token verification middleware flow** — the client sends the Better Auth
session token as `Authorization: Bearer <token>`. On the server,
`verifyToken` looks the token up in the `session` collection, loads the
user and attaches it as `req.user` (401 if missing/invalid, 403 if blocked).
Role middlewares (`verifyCustomer`, `verifyVendor`, `verifyAdmin`) then run
after it, and every protected route also checks resource ownership and
valid status transitions before updating anything. IDs and roles sent by
the client are never trusted — customer/vendor ids are derived from the
token and the stored document.

**Stripe payments** — the server creates a Checkout Session with the
signed-in vendor's id in metadata. Premium is activated *only* by the
`checkout.session.completed` webhook (signature verified against the raw
body), which saves the transaction and sets the plan + expiry. Duplicate
webhook deliveries are ignored by checking the Stripe session id.

## Installation & running locally

Prerequisites: Node.js 20+, a MongoDB Atlas cluster (database
`pizzahubdb`), a Stripe test-mode account, Google OAuth credentials and an
ImgBB API key.

```bash
# 1. Server (terminal 1)
git clone https://github.com/abusayamdev/pizzahub-server-main.git
cd pizzahub-server-main
npm install
cp .env.example .env   # then fill in your own values
npm run dev            # http://localhost:5000
```

```bash
# 2. Client (terminal 2)
git clone https://github.com/abusayamdev/pizzhub-client.git
cd pizzahub-client
npm install
cp .env.example .env.local   # then fill in your own values
npm run dev                  # http://localhost:3000
```

Useful client scripts: `npm run dev`, `npm run build`, `npm run lint`.

## Environment variables

Never commit `.env` files — only variable **names** are listed here.

**Client (`.env.local`):**

| Name | Purpose |
| --- | --- |
| `BETTER_AUTH_SECRET` | Better Auth signing secret |
| `BETTER_AUTH_URL` | Public URL of this app, e.g. `http://localhost:3000` |
| `BETTER_AUTH_DB_URI` | MongoDB connection string for the auth adapter |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth credentials |
| `NEXT_PUBLIC_IMGBBB_API_KEY` | ImgBB key for image uploads |
| `NEXT_PUBLIC_API_BASE_URL` | Express server base URL |
| `STRIPE_SECRET_KEY` | Server-only Stripe key for the checkout route handler |
| `STRIPE_PREMIUM_PRICE_ID` | One-time Premium price id (`price_...`) |

**Server (`.env`):**

| Name | Purpose |
| --- | --- |
| `PORT` | Server port (default 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `CLIENT_URL` | Deployed client origin, used for CORS and Stripe redirects |
| `STRIPE_SECRET_KEY` | Stripe secret key (test mode while developing) |
| `STRIPE_PREMIUM_PRICE_ID` | One-time Premium price id (`price_...`) |
| `STRIPE_WEBHOOK_SECRET` | Webhook signing secret (`whsec_...`) |

## Creating an admin account

Admins are never created through public signup. Register a normal account
first, then in MongoDB Atlas open `pizzahubdb → user`, find that user and
edit its `role` field to `"admin"`. Log in again and you will be redirected
to the admin dashboard.

## Testing payments

Use Stripe **test mode**. Create a one-time Premium price, put its
`price_...` id in the server env, and register a webhook endpoint pointing
to `https://<your-server-domain>/stripe-webhook` subscribed to
`checkout.session.completed` (or use the Stripe CLI locally). Test card:
`4242 4242 4242 4242`, any future expiry, any CVC.

## Deployment

1. Deploy the server first (the client needs the server URL), set all
   server env vars there, and set `CLIENT_URL` to the client domain.
2. Add the Stripe webhook endpoint using the deployed server URL.
3. Deploy the client (e.g. Vercel) with the client env vars above, pointing
   `NEXT_PUBLIC_API_BASE_URL` at the deployed server.
