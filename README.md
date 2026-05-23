# ShopNow E-Commerce MVP — MERN Portfolio Masterpiece 🛍️✨

[![MERN Stack](https://img.shields.io/badge/MERN-Stack-indigo.svg?style=for-the-badge&logo=mongodb)](https://github.com/)
[![React v19](https://img.shields.io/badge/React-v19-blue.svg?style=for-the-badge&logo=react)](https://react.dev/)
[![Redux Toolkit](https://img.shields.io/badge/Redux-Toolkit-violet.svg?style=for-the-badge&logo=redux)](https://redux-toolkit.js.org/)
[![Node.js](https://img.shields.io/badge/Node.js-v20-green.svg?style=for-the-badge&logo=nodedotjs)](https://nodejs.org/)

Welcome to **ShopNow**, a high-fidelity, premium recruiter-ready MERN Stack E-Commerce MVP. Designed with absolute aesthetic excellence and structural stability, this application features a sleek glassmorphic UI, resilient server-side cart synchronization, concurrency-safe atomic inventory decrements, and an integrated dual-mode (Razorpay Public SDK + Custom Simulated Card Portal) checkout pipeline.

---

## 🌟 Premium Features

### 1. Unified Glassmorphic Design System
- Built with **Vanilla Tailwind CSS v4** styling coordinates.
- Curated luxury color styling (slate base with elegant primary indigo/violet highlights).
- Interactive hover transitions, dynamic scales, scrollbars, and customized loaders.
- Dynamic responsive navbar with active shopping bag quantity count badges.

### 2. Robust State Management & API Caching
- Global persistence of user JWT credentials and active profile shipping addresses using **Redux Toolkit**.
- Automated cache invalidation using **RTK Query** tag structures (`Product`, `Category`, `Cart`, `Order`, `User`, `Admin`).
- Debounced catalogs filtering (350ms) to reduce API strain under search, category sort, and pagination.

### 3. Bulletproof Checkout & Payment Gateways
- **Double-Mode Pipeline:** Seamlessly switches between the live **Razorpay checkout modal** and a custom **simulated card sandbox portal** if credentials are mock/missing!
- **Atomic Stock Management:** Product inventory decrements occur atomically using Mongoose `$inc` operations inside transactions during payment verification, avoiding race conditions.
- Cash on Delivery (COD) fallback mode immediately processing stock adjustments and emptying database carts.

### 4. Direct Cloudinary Multi-Image Uploads
- Integrated **Multer-Cloudinary** storage middleware, letting admins upload up to 5 high-resolution product photos concurrently with live tracking indicators.

### 5. Multi-Role Control Panel & Live Statistics
- Reusable **Admin Control Suite** wrapping overview charts, category editing, product catalog CRUD, and status progress transitions (Placed ➔ Confirmed ➔ Shipped ➔ Delivered) with custom timeline log audits.

---

## 🏗️ Monorepo Architecture

The project is structured in a clear monorepo layout, isolating client-side rendering and backend REST APIs:

```
shopnow/
├── client/                 # React + Vite + Tailwind Frontend
│   ├── src/
│   │   ├── api/            # RTK Query axios base configuration
│   │   ├── components/     # Reusable buttons, cards, routes & navbars
│   │   ├── pages/          # Home, catalog, details, checkout & admin panel
│   │   └── redux/          # Global slice configurations (Auth, Cart, Store)
│   └── package.json
│
├── server/                 # Express API + MongoDB Backend
│   ├── config/             # Database connection & Cloudinary setup
│   ├── controllers/        # Core business controller rules
│   ├── middleware/         # Protectors, role-guards & multer uploaders
│   ├── models/             # User, Category, Product, Cart, Order schemas
│   ├── routes/             # REST endpoints mapping
│   ├── seed/               # High-quality mock data populators
│   └── server.js
```

---

## 🔑 Seeding & Default Credentials

To run a mock checkout instantly, run our database seeding populator. It clears old documents, defines spiritual, fashion, and hardware categories, and registers default credentials:

### Customer Account
- **Email:** `user@shopnow.com`
- **Password:** `userpassword123`

### Administrator Account
- **Email:** `admin@shopnow.com`
- **Password:** `adminpassword123`

---

## 🚀 Quickstart Local Deployment

### 1. Initialize MongoDB
Ensure MongoDB is running locally on port `27017` (e.g. `mongodb://localhost:27017/shopnow`).

### 2. Configure Backend Variables
Create a `server/.env` file with these values:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/shopnow
JWT_SECRET=supersecretportfoliojsonwebtokenkey123
CLIENT_URL=http://localhost:5173

# Optional: Add Razorpay & Cloudinary to unlock real-life transactions!
CLOUDINARY_CLOUD_NAME=your_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
RAZORPAY_KEY_ID=rzp_test_mockkeyid
RAZORPAY_KEY_SECRET=mockkeysecret
```

### 3. Run Database Seeding
```bash
cd server
npm run seed  # runs node seed/seedProducts.js
```

### 4. Launch Backend API
```bash
npm run dev   # runs server on http://localhost:5000
```

### 5. Launch Frontend Client
```bash
cd ../client
npm run dev   # runs Vite dev on http://localhost:5173
```

---

## 🛡️ API Endpoints Summary

### Authentication (`/api/auth`)
- `POST /register` — Sign up new customers
- `POST /login` — Retrieve user JWT profiles
- `POST /address` — Save new delivery address parameters

### Products & Cart (`/api/products`, `/api/cart`)
- `GET /products` — Showcase items matching search & price ranges
- `GET /cart` — Synchronize server-side active user shopping bags
- `POST /cart/item` — Add/increment active quantities

### Payments & Orders (`/api/orders`)
- `POST /orders` — Register transaction totals and fetch Razorpay details
- `POST /verify` — Verify cryptographic HMAC payment signatures

---

*Handcrafted with care by Antigravity for Google DeepMind Pair Programming.*
