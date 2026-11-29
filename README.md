# Storeifly

Storeifly is a full-stack commerce application with a React storefront and an Express API. It supports product browsing, Clerk authentication, cart and checkout flows, order management, order chat, customer support video calls, and admin product management.

## Live : https://storeifly.onrender.com

## Features

- Product catalog with categories and product detail pages
- Shopping cart and checkout session creation
- Clerk-based authentication and user synchronization
- Polar checkout and webhook payment handling
- Customer order history and order status pages
- Order chat powered by Stream Chat
- Support and customer video calls powered by Stream Video
- Admin product creation, editing, and image uploads
- ImageKit image storage and authentication
- PostgreSQL persistence through Drizzle ORM
- Sentry error monitoring and tracing
- Dockerized production deployment

## Tech Stack

### Frontend

- React 19
- Vite 8
- React Router
- TanStack Query
- Zustand
- Tailwind CSS 4 and daisyUI
- Clerk
- Stream Chat and Stream Video
- Sentry

### Backend

- Node.js 22
- Express 5
- TypeScript
- PostgreSQL
- Drizzle ORM
- Clerk
- Polar
- Stream
- ImageKit
- Sentry

## Project Structure

```text
storeifly/
├── frontend/        # React and Vite storefront
├── backend/         # Express API and Drizzle configuration
│   ├── scripts/     # Database seed scripts
│   └── src/
│       ├── controllers/
│       ├── db/
│       ├── lib/
│       ├── middleware/
│       ├── routes/
│       └── webhooks/
├── Dockerfile       # Monolithic frontend and backend container build
└── Readme.md
```

## Prerequisites

- Node.js 22 or newer
- npm
- PostgreSQL
- Accounts and credentials for:
  - Clerk
  - Stream
  - ImageKit
  - Polar
  - Sentry, optional

## Environment Variables

Create a `.env` file in `backend/` for the API.

### Required backend variables

```dotenv
NODE_ENV=development
PORT=3001

DATABASE_URL=postgresql://postgres:password@localhost:5432/storeifly

CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...

FRONTEND_URL=http://localhost:5173

POLAR_CHECKOUT_PRODUCT_ID=00000000-0000-0000-0000-000000000000

STREAM_API_KEY=your_stream_api_key
STREAM_API_SECRET=your_stream_api_secret

IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_imagekit_id
```

### Optional backend variables

```dotenv
SENTRY_DSN=https://examplePublicKey@o0.ingest.sentry.io/0
POLAR_ACCESS_TOKEN=polar_oat_...
POLAR_WEBHOOK_SECRET=polar_whs_...
POLAR_API_BASE=https://sandbox-api.polar.sh
```

Create `frontend/.env.local` for the browser application:

```dotenv
VITE_API_URL=http://localhost:3001
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_imagekit_id
VITE_SENTRY_DSN=https://examplePublicKey@o0.ingest.sentry.io/0
```

When the frontend and backend are served from the same domain, `VITE_API_URL` can be left empty.

## Local Development

### 1. Install dependencies

```powershell
cd backend
npm install

cd ../frontend
npm install
```

### 2. Create and migrate the database

Create a PostgreSQL database, set `DATABASE_URL`, and push the Drizzle schema:

```powershell
cd backend
npm run db:push
npm run db:seed
```

The seed command inserts or updates an initial set of catalog products.

### 3. Start the backend

```powershell
cd backend
npm run dev
```

The API is available at `http://localhost:3001`. The health endpoint is:

```text
GET /health
```

### 4. Start the frontend

Open a second terminal:

```powershell
cd frontend
npm run dev
```

Vite prints the local frontend URL, normally `http://localhost:5173`.

## Database Commands

Run these commands from `backend/`:

| Command | Purpose |
|---|---|
| `npm run db:push` | Push the Drizzle schema to PostgreSQL |
| `npm run db:seed` | Insert or update the initial product catalog |
| `npm run build` | Compile the TypeScript API |
| `npm run start` | Run the compiled production API |

## Frontend Commands

Run these commands from `frontend/`:

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create the production frontend bundle |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production bundle locally |

## Webhooks

Configure provider webhook endpoints to point at the running API:

- Clerk: `POST /webhooks/clerk`
- Polar: `POST /webhooks/polar`

Both handlers expect raw request bodies. Add the matching webhook secrets to the backend environment.

## Docker

The Dockerfile builds the React application and TypeScript API into a single runtime image.

Build the image:

```powershell
docker build `
  --build-arg VITE_CLERK_PUBLISHABLE_KEY=pk_test_... `
  -t storeifly .
```

Run the container:

```powershell
docker run --rm -p 3001:3001 `
  -e DATABASE_URL="postgresql://postgres:password@host.docker.internal:5432/storeifly" `
  -e CLERK_PUBLISHABLE_KEY="pk_test_..." `
  -e CLERK_SECRET_KEY="sk_test_..." `
  -e CLERK_WEBHOOK_SECRET="whsec_..." `
  -e FRONTEND_URL="http://localhost:3001" `
  -e POLAR_CHECKOUT_PRODUCT_ID="00000000-0000-0000-0000-000000000000" `
  -e STREAM_API_KEY="your_stream_api_key" `
  -e STREAM_API_SECRET="your_stream_api_secret" `
  -e IMAGEKIT_PUBLIC_KEY="your_imagekit_public_key" `
  -e IMAGEKIT_PRIVATE_KEY="your_imagekit_private_key" `
  -e IMAGEKIT_URL_ENDPOINT="https://ik.imagekit.io/your_imagekit_id" `
  storeifly
```

Open `http://localhost:3001`.

## API Routes

The API exposes the following route groups:

| Route group | Purpose |
|---|---|
| `/health` | Application health check |
| `/api/me` | Current authenticated user |
| `/api/products` | Product catalog |
| `/api/checkout` | Checkout sessions |
| `/api/orders` | Orders and order video/chat actions |
| `/api/stream` | Stream authentication |
| `/api/admin` | Admin product management |
| `/webhooks/clerk` | Clerk webhook events |
| `/webhooks/polar` | Polar webhook events |