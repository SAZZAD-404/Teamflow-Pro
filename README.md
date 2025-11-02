# CPA Affiliate Network Platform

A White-Label CPA (Cost Per Action) Affiliate Network Platform that connects Advertisers with Publishers through a managed marketplace.

## Project Structure

```
cpa-affiliate-network/
├── backend/                 # Node.js/Express API server
│   ├── src/
│   │   ├── index.ts        # Application entry point
│   │   └── utils/
│   │       └── logger.ts   # Winston logger configuration
│   ├── .env.development    # Development environment variables
│   ├── .env.staging        # Staging environment variables
│   ├── .env.production     # Production environment variables
│   ├── .env.example        # Example environment variables
│   ├── package.json
│   └── tsconfig.json
├── frontend/               # React application
│   ├── src/
│   │   ├── main.tsx       # Application entry point
│   │   ├── App.tsx        # Root component
│   │   ├── index.css      # Global styles
│   │   └── store/
│   │       └── index.ts   # Redux store configuration
│   ├── .env.development   # Development environment variables
│   ├── .env.staging       # Staging environment variables
│   ├── .env.production    # Production environment variables
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── .husky/                # Git hooks
├── package.json           # Root package.json (monorepo)
├── .eslintrc.json        # ESLint configuration
├── .prettierrc.json      # Prettier configuration
└── README.md

```

## Technology Stack

### Backend
- Node.js 20 LTS
- Express.js 4.x
- TypeScript
- PostgreSQL 15 with Sequelize ORM
- Redis 7 for caching
- JWT for authentication
- Bull for job queues
- Winston for logging

### Frontend
- React 18 with TypeScript
- Ant Design UI components
- Redux Toolkit for state management
- React Query for data fetching
- Recharts for data visualization
- Vite for build tooling

## Prerequisites

- Node.js >= 20.0.0
- npm >= 10.0.0
- PostgreSQL >= 15
- Redis >= 7

## Getting Started

### 1. Install Dependencies

```bash
# Install root dependencies and workspace dependencies
npm run install:all
```

### 2. Configure Environment Variables

#### Backend
Copy the example environment file and configure for your environment:

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your database credentials, API keys, and other configuration.

#### Frontend
The frontend uses `.env.development` by default. Update if needed:

```bash
cd frontend
# Edit .env.development if needed
```

### 3. Set Up Database

Create a PostgreSQL database:

```bash
createdb cpa_network_dev
```

Database migrations will be added in subsequent tasks.

### 4. Start Development Servers

#### Start Backend (Terminal 1)
```bash
npm run dev:backend
```

The backend API will run on http://localhost:5000

#### Start Frontend (Terminal 2)
```bash
npm run dev:frontend
```

The frontend will run on http://localhost:3000

## Available Scripts

### Root Level
- `npm run install:all` - Install all dependencies
- `npm run dev:backend` - Start backend development server
- `npm run dev:frontend` - Start frontend development server
- `npm run build:backend` - Build backend for production
- `npm run build:frontend` - Build frontend for production
- `npm run lint` - Lint all workspaces
- `npm run format` - Format code with Prettier

### Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm run start` - Start production server
- `npm run lint` - Lint TypeScript files
- `npm run lint:fix` - Lint and fix issues

### Frontend
- `npm run dev` - Start Vite development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Lint TypeScript/React files
- `npm run lint:fix` - Lint and fix issues

## Code Quality

### ESLint
The project uses ESLint for code linting with TypeScript support.

```bash
npm run lint
```

### Prettier
Code formatting is handled by Prettier.

```bash
npm run format
```

### Git Hooks
Husky is configured to run lint-staged on pre-commit, which will:
- Lint and fix JavaScript/TypeScript files
- Format all files with Prettier

## Environment Configuration

### Development
- Backend: Uses `.env.development`
- Frontend: Uses `.env.development`
- Database: Local PostgreSQL
- Redis: Local Redis
- Payment Gateways: Sandbox mode

### Staging
- Backend: Uses `.env.staging`
- Frontend: Uses `.env.staging`
- Database: Staging database
- Redis: Staging Redis
- Payment Gateways: Sandbox mode

### Production
- Backend: Uses `.env.production`
- Frontend: Uses `.env.production`
- Database: Production database
- Redis: Production Redis cluster
- Payment Gateways: Live mode

## API Documentation

The API follows RESTful conventions and is versioned at `/api/v1`.

### Health Check Endpoints
- `GET /health` - Basic health check
- `GET /ready` - Readiness check

API documentation will be expanded as endpoints are implemented.

## Project Status

This is the initial project setup. The following tasks are planned:
- Database models and migrations
- Authentication system
- Publisher dashboard
- Advertiser dashboard
- Admin dashboard
- Tracking engine
- Payment integrations
- Notification system

## Contributing

1. Create a feature branch
2. Make your changes
3. Ensure tests pass and code is linted
4. Submit a pull request

## License

Proprietary - All rights reserved
