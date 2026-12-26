# GreenBasket — Smart Grocery Marketplace (Frontend)

**Purpose:** Responsive React + Vite client for **GreenBasket**, enabling customers to browse groceries, search/filter/paginate, chat with an AI grocery assistant, manage carts, pay via Stripe or Cash on Delivery, and track orders — alongside full Store Manager and Admin dashboards with live charts.

**Live URL:** _Add your deployed frontend URL here (e.g., https://your-app.vercel.app)_

## Key Features

- **Modern Animated Home Page:** 3-slide grocery hero carousel, dynamic Featured Products, Special Offers section, Shop by Category, Why Choose GreenBasket, and How GreenBasket Works with Framer Motion viewport transitions.
- **Shop & Advanced Filtering:** Live search, category filter, price range, in-stock and on-offer toggles, sorting, skeleton loaders, empty states, and pagination.
- **Auth & Role Routing:** Login/Register with inline password validation, Forgot Password dialog, Google Sign-In button, protected routes with reload persistence (`/auth/me`), and post-login redirect back to intended product pages.
- **Shopping Cart & Checkout:** Quantity controls, confirmation dialog on remove, live navbar badge, delivery address form, subtotal/discount/delivery breakdown, Cash on Delivery & Stripe Checkout, and `/payment/success`, `/payment/fail`, `/payment/cancel` pages.
- **Role-Based Dashboards with Charts:**
  - **Admin:** 8 dynamic stats, revenue area chart, orders bar chart, manage store managers, filterable transactions table, profile management.
  - **Store Manager:** 8 dynamic stats, stock pie chart, orders bar chart, full My Store CRUD (Add/Edit/Delete with ImgBB upload), order status control, profile & store settings.
  - **Customer:** Aggregated stats, orders chart, order history with cancel action, live marketplace preview, profile management.
- **AI Grocery Assistant:** Floating chatbot powered by the backend Gemini API endpoint with quick prompt chips and loading/error handling.
- **Production SPA Routing:** Includes `vercel.json` and `public/_redirects` so route reloads never 404.

## Setup

1. Copy `.env.example` to `.env` and set `VITE_API_URL` (and optionally `VITE_GOOGLE_CLIENT_ID`).
2. Run `npm install`.
3. Run `npm run dev` (starts on `http://localhost:3000`).
4. Run `npm run build` to build for production.

## npm Packages Used

- `react`, `react-dom`, `react-router-dom`
- `axios`
- `framer-motion`
- `lucide-react`
- `recharts`
- `react-hot-toast`
- `vite`, `@vitejs/plugin-react`
