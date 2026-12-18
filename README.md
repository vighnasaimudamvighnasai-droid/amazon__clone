# 🛍 ShopZone — Full-Stack Amazon Clone

A complete, working e-commerce application built with **React + Vite** on the frontend and a **Node.js / Express** REST API on the backend. Data is stored in **Supabase** (or a zero-setup local JSON database when Supabase is not configured). Authentication uses **Supabase Auth** when connected, with a secure local JWT fallback so the project runs immediately after cloning.

---

## ✨ Features

### Storefront
- Amazon-inspired premium, fully responsive design (mobile / tablet / desktop)
- Sticky navigation with live **product suggestions** while typing
- 11 real categories: Mobiles, Laptops, Electronics, Fashion, Men's Clothing, Women's Clothing, Shoes, Home Appliances, Books, Beauty Products, Gaming Accessories
- Home page with rotating hero banners, category tiles, Today's Deals with countdown, trending products, best sellers and promo banners
- **Every product** shows a real Unsplash product photo, name, price, MRP, discount, ratings, review count, description, stock status, Add to Cart and Buy Now
- Category / search pages with** price, rating, discount, stock filters and sorting
- Product detail page with gallery, specs, stock, quantity picker, reviews and related products
- Customer reviews & ratings (one review per user per product)

### Accounts & shopping
- Registration / login with validation and inline errors
- Profile with editable name, phone and default delivery address
- Cart with quantity +/-, remove, save-for-later, automatic totals, free-shipping threshold
- Wishlist (works for guests and syncs to the database when signed in)
- Checkout with delivery address, Card / UPI / Cash-on-Delivery, validation and simulated payment
- Order confirmation page with invoice summary, order history with progress tracker

### Admin dashboard (`/admin`)
- Sales stats: revenue, orders, units, customers, AOV, 7-day revenue chart, status distribution, top products
- Product CRUD (add / edit / delete, flags, specs, image URL)
- Category CRUD (delete blocked while products exist)
- Order status management and CSV export
- User role management

---

## 🚀 Run locally (zero setup)

Requirements: **Node.js 18+** and npm.

```powershell
# 1. Install root + server + client dependencies
npm run install:all

# 2. Start API (port 5000) and React dev server (port 5173) together
npm run dev
```

Open **http://localhost:5173**. Vite proxies `/api` to the Express server automatically.

> **PowerShell tip:** if your machine blocks `npm.ps1` with an execution-policy error, use `npm.cmd` instead of `npm`, or run the commands in Command Prompt / VS Code's terminal.

### Deploy frontend and backend separately

The frontend uses `/api` by default, which works with the local Vite proxy and when Express serves the built frontend. If the frontend and backend have different public URLs, create `client/.env` from [`client/.env.example`](client/.env.example) and set `VITE_API_URL` to the backend API URL, including `/api` (for example, `https://api.example.com/api`). Rebuild and redeploy the frontend after changing this value. The backend already enables cross-origin API requests.

### Demo accounts

| Role  | Email              | Password  |
|-------|--------------------|-----------|
| User  | user@shop.com      | user123   |
| Admin | admin@shop.com     | admin123  |

You can also click the demo credential buttons on the sign-in page.

Useful scripts:

```powershell
npm run seed     # reset local DB to original catalogue/users/orders
npm run build    # production React build into client/dist
npm start        # serve the built app + API from port 5000
```

---

## ☁ Connect Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql).
3. Generate the catalogue SQL:

   ```powershell
   node server/src/exportSupabaseSeed.js
   ```

   This writes `supabase/seed.sql`. Run that file in the SQL Editor too.
4. Copy `.env.example` to `.env` in the project root and fill in:

   ```env
   SUPABASE_URL=https://xxxx.supabase.co
   SUPABASE_ANON_KEY=eyJ...
   SUPABASE_SERVICE_KEY=eyJ...   # service_role key — server-side only
   JWT_SECRET=a-long-random-string
   ```

5. Restart `npm run dev`. The health endpoint will report `"mode": "supabase"`.

**Auth behaviour in Supabase mode:** registration calls `auth.admin.createUser` (email pre-confirmed), sign-in calls `signInWithPassword`, and a `profiles` row is kept for app metadata/roles. The server then issues its own short-lived JWT for API calls. The service-role key never reaches the browser.

To promote your account to admin after signing up:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

> The local JSON database lives at `server/data/db.json`. It is created automatically on first run and is safe to delete to reset.

---

## 🧱 Project structure

```
amazon-clone/
├─ package.json               # root scripts (dev, build, install:all)
├─ .env.example
├─ supabase/
│  ├─ schema.sql              # tables, indexes, RLS policies
│  └─ seed.sql                # generated catalogue insert
├─ server/
│  ├─ package.json
│  └─ src/
│     ├─ index.js             # Express app + routes + static build
│     ├─ db.js                # Supabase / local-JSON data adapter
│     ├─ seed.js              # 66 real-image products, 11 categories
│     ├─ exportSupabaseSeed.js
│     ├─ middleware/auth.js   # JWT verification + admin guard
│     └─ routes/
│        ├─ auth.js  products.js  shop.js  orders.js  admin.js
└─ client/
   ├─ package.json  vite.config.js  index.html
   └─ src/
      ├─ main.jsx  App.jsx  styles.css
      ├─ api/client.js
      ├─ context/StoreContext.jsx
      ├─ components/  (Navbar, SearchBar, ProductCard, Rating, Footer, Toasts)
      └─ pages/       (Home, Listing, ProductDetail, Cart, Checkout,
                        OrderConfirmation, Orders, Wishlist, Profile,
                        Auth, Admin, NotFound)
```

---

## 🔌 API overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health + active database mode |
| POST | `/api/auth/register` / `/login` | Authentication |
| GET / PUT | `/api/auth/me` | Current profile |
| GET | `/api/products?category=&search=&sort=&minPrice=&maxPrice=&rating=` | Product listing/filtering |
| GET | `/api/products/:id` | Product detail |
| GET / POST | `/api/products/:id/reviews` | Reviews |
| GET / POST / PUT / DELETE | `/api/products` `/api/products/:id` | Admin product CRUD |
| GET / POST / PUT / DELETE | `/api/shop/categories` | Category management |
| GET / PUT | `/api/shop/cart` | Cart sync |
| GET / PUT | `/api/shop/wishlist` | Wishlist sync |
| POST | `/api/orders` | Place order (server recalculates prices) |
| GET | `/api/orders/mine` / `/api/orders/:id` | Order history/detail |
| GET / PATCH | `/api/orders/admin/...` | Admin order management |
| GET | `/api/admin/stats` `/api/admin/users` | Dashboard data |

All writes validate input on the server. Prices and discounts used for orders are always recomputed from the database, never trusted from the client.

---

## 💳 Payment note

The checkout uses a **demo payment gateway** — it validates card/UPI fields and records a simulated transaction ID. No real money is charged. To go live, replace the simulated authorisation in `server/src/routes/orders.js` with a Stripe/PayU/Razorpay server-side charge and store the real payment intent ID in `paymentStatus`/`transactionId`.

## 🖼 Product images

All catalogue images are real photographs served from `images.unsplash.com` with stable photo IDs — no random placeholders or generated images. The image URLs are stored in the database (and in `supabase/seed.sql`), so products can be edited to use any real CDN URL from the admin panel.
#   a m a z o n  
 