<p align="center"><img src="apps/web/public/logo.svg" alt="Levrix" height="56" /></p>

# Levrix

Levrix is a real-time leveraged BTC trading platform: go long or short with up to 100x leverage, set take-profit and stop-loss, and let the engine auto-liquidate under-margined positions. Built with Node.js, Express, Redis Streams, PostgreSQL and a Next.js frontend.

**Live demo:** https://levrix-one.vercel.app

## Screenshots

### Trading dashboard

Live BTC/USDC candlestick chart, real-time bid/ask ticker, the order panel with leverage, take-profit and stop-loss, and open positions with live PnL.

![Levrix trading dashboard, light mode](docs/screenshots/marketplace-light.png)

![Levrix trading dashboard, dark mode](docs/screenshots/marketplace-dark.png)

### Home

| Light | Dark |
| --- | --- |
| ![Levrix home page, light mode](docs/screenshots/home-light.png) | ![Levrix home page, dark mode](docs/screenshots/home-dark.png) |

### Light and dark mode

Every page has light and dark themes. Use the sun/moon button in the header to switch. The first visit follows your system setting, and your choice is saved in the browser.

## Monorepo Structure

This project uses [Turborepo](https://turbo.build/) for monorepo management and includes:

- **API Service** (`apps/api-service/`) - Express API server for authentication, trading, and balance management (Port 3001)
- **Engine Service** (`apps/engine-service/`) - Trading engine for order processing and price monitoring (Port 3002)
- **Price Poller Service** (`apps/price-poller-service/`) - WebSocket connection to Backpack Exchange for real-time prices (Port 3003)
- **Web** (`apps/web/`) - Next.js frontend application
- **Shared Packages** (`packages/`) - Shared utilities, UI components, types, and configurations

## Overview

### 1. **API Service** (`apps/api-service/`)

- HTTP API server for user authentication (JWT), order management, balance operations, and candle data
- Communicates with the Trading Engine via Redis streams
- Built with Express.js and TypeScript
- Runs on **Port 3001**

### 2. **Engine Service** (`apps/engine-service/`)

- Core trading engine that processes orders, manages positions, handles liquidations
- Monitors open positions for take-profit and stop-loss triggers
- Manages user balances in real-time and saves order data to the database
- Built with Node.js and Redis streams
- Runs on **Port 3002**

### 3. **Price Poller Service** (`apps/price-poller-service/`)

- Maintains WebSocket connection to Backpack Exchange for real-time BTC_USDC prices
- Sends price updates to the trading engine via Redis streams
- Built with Node.js and WebSocket
- Runs on **Port 3003**

## Architecture
![Architecture](apps/web/public/images/architecture.png)

A detailed, editable diagram is in [`architecture.excalidraw`](architecture.excalidraw) (open it at [excalidraw.com](https://excalidraw.com)).


## Database Structure

The system uses PostgreSQL with Prisma ORM.

### Users

```
id
email
password
name
```

### Assets

```
symbol
balance
decimals
userId
```

### Orders

```
id
userId
side
qty
openingPrice
closingPrice
status
leverage
takeProfit
stopLoss
pnl
closeReason
```

## Setup Project

### Prerequisites

- Node.js
- Docker
- PostgreSQL database (using docker)
- Redis server (using docker)
- pnpm package manager

### Installation

1. **Install dependencies:**

   ```bash
   pnpm install
   ```

2. **Set up environment variables:**
   Create a `.env` file in `apps/api-service/`, `apps/engine-service/` and `packages/prisma/`:

   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/trading_db"
   REDIS_HOST=localhost        # or REDIS_URL="redis://localhost:6379"
   REDIS_PORT=6379
   PORT=3001                   # api-service only
   JWT_SECRET=change-me        # api-service only
   CORS_ORIGINS=               # api-service only, optional comma-separated extra origins
   ```

   The price poller reads `REDIS_HOST` / `REDIS_PORT` / `REDIS_URL` from the shell environment (defaults to `localhost:6379`).
   The web app uses `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:3001`).

3. **Start Postgres and Redis with Docker:**

   ```bash
   docker compose up -d postgres redis
   ```

   (`docker compose up -d` builds and starts every backend service as well.)

4. **Set up the database:**
   ```bash
   cd packages/prisma
   npx prisma migrate deploy
   npx prisma generate
   ```

### Running the Application

#### Using Turbo (Recommended)

**Start all services:**

```bash
pnpm run dev
```

**Start specific services:**

```bash
pnpm run build
pnpm run lint
pnpm run check-types
```

#### Manual Service Management

The backend consists of three separate microservices that need to be running:

1. **Start the API Service (Port 3001):**

   ```bash
   pnpm run dev:api
   ```

2. **Start the Engine Service (Port 3002):**

   ```bash
   pnpm run dev:engine
   ```

3. **Start the Price Poller Service (Port 3003):**
   ```bash
   pnpm run dev:price-poller
   ```

**Note**: All three services must be running for the platform to work properly.

#### Production Service

For production builds:

1. **Build and start API Service:**
   ```bash
   pnpm run start:api
   ```

2. **Build and start Engine Service:**
   ```bash
   pnpm run start:engine
   ```

3. **Build and start Price Poller Service:**
   ```bash
   pnpm run start:price-poller
   ```

## API Endpoints

### Authentication

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`

### Trading

- `POST /trade/open`
- `POST /trade/close/:orderId`
- `GET /trade/orders`
- `GET /trade/orders/:orderId`

### Balance

- `GET /balance`
- `GET /balance/:symbol`
- `POST /balance/deposit`

### Candles (Price Data)

- `GET /candles`

### Inter-Service Communication

The services communicate via Redis streams:

- `engine-stream`: Price updates and order requests flow from API Service and Price Poller to Engine Service
- `callback-queue`: Order confirmations and status updates flow from Engine Service back to API Service

**Service Ports:**
- API Service: 3001
- Engine Service: 3002 (internal processing, no HTTP endpoints)
- Price Poller Service: 3003 (internal processing, no HTTP endpoints)

## Turbo Development

This project uses Turborepo for efficient monorepo development:

### Turbo Commands

- `pnpm run dev` - Start all applications in development mode
- `pnpm run build` - Build all packages and applications
- `pnpm run lint` - Lint all packages
- `pnpm run check-types` - Type check all packages
- `pnpm run format` - Format code with Prettier

## Deployment

The backend can run as a single service: `pnpm run build:backend` builds the API, engine and price poller, and `pnpm run start:backend` runs all three together (`scripts/start-backend.js`).

**Backend service** (e.g. a Render web service, health check `/health`):

- Build: `corepack enable && pnpm install --frozen-lockfile --prod=false && pnpm run build:backend`
- Start: `pnpm run start:backend`
- Env: `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET`, `CORS_ORIGINS`, `NODE_ENV=production`

**Web app** (e.g. Vercel, root directory `apps/web`):

- Env: `NEXT_PUBLIC_API_URL=/api` and `API_PROXY_TARGET=<backend URL>`. Requests to `/api/*` are proxied to the backend through the web app's domain, so the login cookie is first-party.

Run `npx prisma migrate deploy` in `packages/prisma` against the production database before the first deploy.
