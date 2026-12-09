# Libaas Frontend

## Setup

Install dependencies:

```bash
npm install
```

Set `VITE_API_URL` in `.env` to the backend API base URL (default: `http://localhost:5000/api`).

## Run

Start the Vite development server:

```bash
npm run dev
```

The public storefront is available at `http://localhost:5173`. After signing in with the configured admin account, manage products at `/admin/products`.

## Deploy to Vercel

Import the frontend repository as its own Vercel project (Root Directory `./`; use `libaas-frontend` only if deploying from a monorepo) with the Vite framework preset. Vercel uses `npm run build` and `dist` as the output directory. Set `VITE_API_URL` as the deployed backend URL ending in `/api`. The included `vercel.json` sends client-side routes back to the React app.
