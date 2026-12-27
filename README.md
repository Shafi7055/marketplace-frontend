# GreenBasket — Smart Grocery Marketplace

A responsive grocery marketplace where customers can discover products, manage a cart, and continue to hosted Stripe Checkout or choose cash on delivery. Store managers and administrators have dashboards for products, orders, and platform operations.

| App | URL |
| --- | --- |
| Live storefront | [marketplace-frontend-c874.vercel.app](https://marketplace-frontend-c874.vercel.app/) |
| Backend API | [greenbasket-api-ao3v.onrender.com](https://greenbasket-api-ao3v.onrender.com/api) |

## Features

- **Explore and search:** Product catalog with category, price, availability, discount, sorting, and pagination controls.
- **Shopping and checkout:** Persistent cart, server-verified order totals, delivery details, Cash on Delivery, and redirect to Stripe-hosted Checkout.
- **Role-based dashboards:** Separate customer, store manager, and administrator experiences, including analytics and order status management.
- **Product management:** Store managers manage their assigned store; administrators can add products to a selected store.
- **AI grocery assistant:** Ask grocery questions and get catalog-aware shopping suggestions through the backend.
- **Authentication:** Email/password and Google Sign-In, protected routes, and role-aware navigation.
- **Responsive interface:** Mobile-friendly layouts, loading states, informative empty states, and animated sections.

## Tech Stack

- React 18 and React Router
- Vite
- Axios
- Framer Motion
- Recharts
- Lucide React
- React Hot Toast

## Run Locally

### 1. Start the backend

Follow the setup steps in the [backend README](../marketplace-backend/README.md). The default local API address is `http://localhost:8011/api`.

### 2. Configure and start the frontend

```bash
npm install
```

Create a local `.env` from `.env.example` and configure:

```dotenv
VITE_API_URL=http://localhost:8011/api
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id
```

Then run:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To create and preview a production build:

```bash
npm run build
npm run preview
```

## Environment Variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | Yes | Backend API base URL, including `/api`. |
| `VITE_GOOGLE_CLIENT_ID` | For Google Sign-In | Google OAuth client ID used by the browser sign-in flow. |

Only public client configuration belongs in Vite variables. Never put server secrets, such as Stripe or Gemini keys, in the frontend environment.

## Deployment

The frontend is configured for Vercel and SPA route rewrites are defined in [`vercel.json`](./vercel.json).

1. Deploy this repository to Vercel with the repository root as the project root.
2. Set `VITE_API_URL` to the deployed backend URL followed by `/api`.
3. If enabling Google Sign-In, set `VITE_GOOGLE_CLIENT_ID` and configure the matching authorized origins in Google Cloud.
4. Redeploy after changing environment variables. Set the backend's `CLIENT_URL` to the deployed frontend origin.

## Related Repository

- [GreenBasket backend API](https://github.com/Shafi7055/marketplace-backend)
