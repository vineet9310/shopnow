# ShopNow MVP — Design Spec

**Date:** 2026-05-21
**Status:** Draft (pending user review)
**Scope:** Lean MVP (Option A) — portfolio-ready, client-sellable
**Timeline target:** 1–2 weeks
**Stack:** MERN (MongoDB, Express, React, Node.js)

---

## 1. Goals & Non-Goals

### Goals
- A polished, **deployed**, full-stack e-commerce app suitable for a portfolio piece and capable of being sold/adapted for a real client.
- Demonstrate resume-worthy skills: JWT auth, RBAC, REST API design, MongoDB modeling, Razorpay payments, Cloudinary uploads, Redux Toolkit, responsive UI, deployment pipeline.
- Multi-category product catalog (spiritual, fashion, electronics, etc. — generic, swappable seed data).

### Non-Goals (cut from MVP, deferred to v2)
- Product reviews & ratings (`ratingAvg` field exists but no review write flow)
- Coupon / discount engine
- Wishlist
- Google OAuth (JWT email/password only)
- Email notifications (Nodemailer)
- Admin analytics charts (only basic stats numbers)
- CSV bulk import
- Refunds via Razorpay API (manual for v1)
- Multi-address selector on checkout (single saved address used)
- PDF invoice download

---

## 2. Architecture

```
┌─────────────────┐     HTTPS/JSON      ┌──────────────────┐
│  React Client   │ ◄─────────────────► │  Express API     │
│  (Vercel)       │     JWT in header    │  (Render)        │
└─────────────────┘                      └────────┬─────────┘
                                                  │
                          ┌───────────────────────┼───────────────────────┐
                          ▼                       ▼                       ▼
                   ┌─────────────┐        ┌──────────────┐        ┌─────────────┐
                   │ MongoDB     │        │  Cloudinary  │        │  Razorpay   │
                   │ Atlas       │        │  (images)    │        │  (payments) │
                   └─────────────┘        └──────────────┘        └─────────────┘
```

- **Monorepo** with two top-level folders: `client/` and `server/`.
- **client/** → Vercel; **server/** → Render; **DB** → MongoDB Atlas free tier.
- **Auth:** stateless JWT (7-day expiry) in `Authorization: Bearer <token>` header.
- **CORS:** server allows only the deployed Vercel URL + `localhost:5173`.

---

## 3. Data Models

```js
// User
{
  _id, name, email (unique), passwordHash,
  role: "user" | "admin",
  avatar: { url, public_id },
  addresses: [{ label, line1, city, state, pincode, phone }],
  createdAt
}

// Product
{
  _id, name, slug (unique), description,
  price, mrp, discount,            // mrp=original, price=selling
  category (ref: Category), brand,
  stock,
  images: [{ url, public_id }],    // Cloudinary
  ratingAvg: 0, numReviews: 0,     // denormalized; unused in MVP write paths
  isPublished: Boolean (default true),
  createdBy: ObjectId(User),
  createdAt
}

// Category
{ _id, name, slug (unique), icon }

// Cart  (one per user)
{
  _id, user: ObjectId(User) (unique),
  items: [{ product: ObjectId(Product), qty }],
  updatedAt
}

// Order
{
  _id, user: ObjectId(User),
  items: [{ product, name, image, price, qty }],   // snapshot at order time
  shippingAddress: { label, line1, city, state, pincode, phone },
  itemsTotal, shippingFee, tax, grandTotal,
  payment: {
    method: "razorpay" | "cod",
    status: "pending" | "paid" | "failed",
    razorpayOrderId, razorpayPaymentId, razorpaySignature
  },
  orderStatus: "placed" | "confirmed" | "shipped" | "delivered" | "cancelled",
  statusHistory: [{ status, changedAt, note }],
  createdAt
}
```

**Design choices:**
- **Order items snapshot product fields** (name, image, price) so future product edits don't mutate historical orders.
- **Cart lives server-side** keyed by user — sync across devices, simpler than dual-storage.
- **`slug` on Product and Category** for SEO-friendly URLs.
- **Indices:** `Product.slug` unique, `Product.category` for filter, `Order.user` for "my orders", `User.email` unique.

---

## 4. API Surface

All responses follow `{ success: boolean, data?: any, message?: string }`. Errors handled by a centralized `errorHandler` middleware.

| Method | Path | Role | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | public | Register, returns user + JWT |
| POST | `/api/auth/login` | public | Login, returns user + JWT |
| GET | `/api/auth/me` | user | Current user |
| PUT | `/api/auth/profile` | user | Update name/avatar |
| PUT | `/api/auth/address` | user | Add/update/delete addresses |
| GET | `/api/products` | public | List + filters (`category`, `q`, `min`, `max`, `sort`, `page`, `limit`) |
| GET | `/api/products/:slug` | public | Single product |
| POST | `/api/products` | admin | Create |
| PUT | `/api/products/:id` | admin | Update |
| DELETE | `/api/products/:id` | admin | Delete |
| POST | `/api/products/upload-image` | admin | Multer → Cloudinary, returns `{url, public_id}` |
| GET | `/api/categories` | public | List |
| POST | `/api/categories` | admin | Create |
| DELETE | `/api/categories/:id` | admin | Delete |
| GET | `/api/cart` | user | Get cart |
| POST | `/api/cart/item` | user | Add/update item qty |
| DELETE | `/api/cart/item/:productId` | user | Remove item |
| POST | `/api/orders` | user | Create order; returns Razorpay order details if method=razorpay |
| POST | `/api/orders/verify` | user | Verify Razorpay signature → mark paid |
| GET | `/api/orders/my` | user | User's orders |
| GET | `/api/orders/:id` | user/admin | Order detail (owner-only or admin) |
| GET | `/api/orders` | admin | All orders + filters |
| PUT | `/api/orders/:id/status` | admin | Update order status |
| POST | `/api/orders/:id/cancel` | user | Cancel if status=placed |
| GET | `/api/admin/stats` | admin | Totals: revenue, orders, users, low-stock count |

---

## 5. Auth Flow

1. **Register:** validate input → bcrypt hash → save User → sign JWT (7-day) → return `{ user, token }`.
2. **Login:** lookup by email → bcrypt compare → sign JWT → return `{ user, token }`.
3. **Middleware:** `authMiddleware` reads `Authorization` header, verifies JWT, attaches `req.user`. `adminMiddleware` rejects non-admins (used after `authMiddleware`).
4. **Frontend:** JWT in `localStorage`; `authSlice` hydrates from storage on mount; `<ProtectedRoute>` redirects to `/login` if missing; `<AdminRoute>` further checks `role`.

---

## 6. Payment Flow (Razorpay)

```
1. POST /api/orders { items, address, method:"razorpay" }
2. Server: validate cart, create Order (status=placed, payment.status=pending),
           call razorpay.orders.create({ amount, currency:"INR", receipt:order._id }),
           return { orderId, razorpayOrderId, amount, key:RAZORPAY_KEY_ID }
3. Client opens Razorpay checkout modal with above
4. On success Razorpay returns { razorpay_payment_id, razorpay_order_id, razorpay_signature }
5. POST /api/orders/verify { orderId, razorpay_payment_id, razorpay_signature }
6. Server: HMAC-SHA256(razorpay_order_id + "|" + razorpay_payment_id, KEY_SECRET)
           compare to signature. If match → payment.status="paid",
           orderStatus="confirmed", decrement Product.stock. Else "failed".
7. Client → /orders/:id/success
```

**COD:** skip steps 2 (no Razorpay call) through 6; order saved with `payment.status="pending"`, `orderStatus="confirmed"`, stock decremented immediately.

**Stock handling:** decrement on order confirmation. If any item's `stock < qty` at validation time, reject with 400.

---

## 7. Frontend Pages & State

**Public:** Home, ProductList (`/products`), ProductDetail (`/products/:slug`), Login, Register
**User (auth required):** Cart, Checkout, OrderSuccess, MyOrders, OrderDetail (with status timeline), Profile
**Admin (admin role required):** Dashboard, ProductsManage, ProductForm (create/edit), OrdersManage, UsersList

**State (Redux Toolkit):**
- `authSlice` — `{ user, token, isAdmin }` (persisted to localStorage)
- `cartSlice` — `{ items, totals }` (refetched from server on login; optimistic updates)
- **RTK Query** slices for `productsApi`, `ordersApi`, `categoriesApi`, `adminApi` (caching + auto-refetch on mutation invalidation)

**UI:** Tailwind CSS, mobile-first responsive. Plain components (no heavy UI library). React Router v6 with `<ProtectedRoute>` and `<AdminRoute>` wrappers.

---

## 8. Folder Structure

```
shopnow/
├── client/
│   ├── src/
│   │   ├── api/                 RTK Query slices
│   │   ├── components/
│   │   │   ├── common/          Navbar, Footer, Loader, ProtectedRoute, AdminRoute
│   │   │   ├── product/         ProductCard, ProductGrid, Filters
│   │   │   ├── cart/            CartItem, CartSummary
│   │   │   └── admin/           Sidebar, StatCard, DataTable
│   │   ├── pages/
│   │   │   ├── Home.jsx, ProductList.jsx, ProductDetail.jsx
│   │   │   ├── Cart.jsx, Checkout.jsx, OrderSuccess.jsx
│   │   │   ├── MyOrders.jsx, OrderDetail.jsx, Profile.jsx
│   │   │   ├── Login.jsx, Register.jsx
│   │   │   └── admin/  Dashboard.jsx, Products.jsx, Orders.jsx, Users.jsx
│   │   ├── redux/   store.js, slices/{auth,cart}Slice.js
│   │   ├── utils/   axios.js, formatters.js, razorpay.js
│   │   ├── App.jsx, main.jsx
│   ├── .env                     VITE_API_URL, VITE_RAZORPAY_KEY_ID
│   ├── tailwind.config.js, vite.config.js, package.json
│
├── server/
│   ├── config/     db.js, cloudinary.js
│   ├── controllers/  authController, productController, categoryController,
│                     cartController, orderController, adminController
│   ├── middleware/   authMiddleware, adminMiddleware, uploadMiddleware,
│                     errorHandler, notFound
│   ├── models/       User, Product, Category, Order, Cart
│   ├── routes/       authRoutes, productRoutes, categoryRoutes,
│                     cartRoutes, orderRoutes, adminRoutes
│   ├── utils/        generateToken, asyncHandler
│   ├── seed/         seedProducts.js
│   ├── .env          MONGO_URI, JWT_SECRET, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET,
│                     CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY,
│                     CLOUDINARY_API_SECRET, CLIENT_URL, PORT
│   ├── server.js, package.json
│
├── README.md            (demo link, screenshots, tech badges, .env.example, setup steps)
├── .gitignore
└── docs/                (this spec + implementation plan)
```

---

## 9. Deployment

- **Frontend (Vercel):** Import GitHub repo → set root to `client/` → add env vars → deploy on push to `main`.
- **Backend (Render):** New Web Service → repo root `server/` → build `npm install`, start `npm start` → env vars in Render dashboard.
- **DB (MongoDB Atlas):** Free M0 cluster, network access `0.0.0.0/0` (so Render can connect), one DB user.
- **CORS:** server reads `CLIENT_URL` env, allows only that + `http://localhost:5173`.

---

## 10. Pre-Requisites (Step 0 — user does once)

| Service | Why | Free tier? |
|---|---|---|
| MongoDB Atlas | Database | Yes (M0 512MB) |
| Razorpay | Payments (test mode) | Yes |
| Cloudinary | Image hosting | Yes (25GB/mo) |
| Vercel | Frontend host | Yes |
| Render | Backend host | Yes (sleeps after inactivity) |
| GitHub | Repo + OAuth for Vercel/Render | Yes |

---

## 11. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Render free tier sleeps → cold start ~30s | Note in README; can add cron ping or upgrade later |
| Razorpay test mode only — no real payments | Document clearly in README; live mode requires KYC |
| MongoDB Atlas IP whitelist for Render dynamic IPs | Use `0.0.0.0/0` in MVP; document trade-off |
| Cloudinary public IDs in DB — orphans if delete fails | Add `try/catch` around `cloudinary.uploader.destroy`; log orphans |
| JWT in localStorage → XSS risk | Strict Content-Security-Policy header on Express; sanitize all user-rendered fields |
| Stock race condition under concurrent orders | Use `findOneAndUpdate` with `$gte` stock check (atomic) |

---

## 12. Success Criteria

- User can browse products, add to cart, checkout via Razorpay (test) **or** COD, see order in "My Orders" with status timeline.
- Admin can log in, add/edit/delete products with images, view all orders, update order status, see basic stats.
- App is deployed: Vercel URL + Render URL both live, accessible from any device.
- README has: live demo link, 4-6 screenshots, tech-stack badges, `.env.example`, local setup instructions, deployment notes.
- All resume highlights demonstrably visible: JWT, Razorpay, RBAC, REST, MongoDB aggregation (in admin stats), Cloudinary, Redux Toolkit, responsive UI, deployed.

---

## 13. Open Questions for User Review

1. Razorpay test account ready, or part of Step 0 setup?
2. Logo/brand name "ShopNow" final, or want to rename?
3. Hosting region preference (Render → Singapore region is closest for India users)?
