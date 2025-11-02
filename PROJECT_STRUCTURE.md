# Project Structure Overview

This document provides an overview of the CPA Affiliate Network Platform project structure.

## Directory Structure

```
cpa-affiliate-network/
│
├── backend/                          # Node.js/Express Backend
│   ├── src/
│   │   ├── config/                   # Configuration files (future)
│   │   ├── controllers/              # Request handlers (future)
│   │   ├── middleware/               # Express middleware (future)
│   │   ├── models/                   # Database models (future)
│   │   ├── routes/                   # API routes (future)
│   │   ├── services/                 # Business logic (future)
│   │   ├── utils/
│   │   │   └── logger.ts            # Winston logger configuration
│   │   └── index.ts                 # Application entry point
│   ├── logs/                        # Log files directory
│   ├── .env.development             # Development environment variables
│   ├── .env.staging                 # Staging environment variables
│   ├── .env.production              # Production environment variables
│   ├── .env.example                 # Example environment template
│   ├── .eslintrc.json              # Backend ESLint config
│   ├── .gitignore                  # Backend Git ignore rules
│   ├── .dockerignore               # Docker ignore rules
│   ├── Dockerfile                  # Backend Docker configuration
│   ├── package.json                # Backend dependencies
│   └── tsconfig.json               # TypeScript configuration
│
├── frontend/                        # React Frontend
│   ├── src/
│   │   ├── components/             # Reusable React components (future)
│   │   ├── hooks/                  # Custom React hooks (future)
│   │   ├── pages/                  # Page components (future)
│   │   ├── services/               # API service layer (future)
│   │   ├── store/
│   │   │   └── index.ts           # Redux store configuration
│   │   ├── utils/                  # Utility functions (future)
│   │   ├── App.tsx                # Root component
│   │   ├── main.tsx               # Application entry point
│   │   └── index.css              # Global styles
│   ├── .env.development           # Development environment variables
│   ├── .env.staging               # Staging environment variables
│   ├── .env.production            # Production environment variables
│   ├── .eslintrc.json            # Frontend ESLint config
│   ├── .gitignore                # Frontend Git ignore rules
│   ├── .dockerignore             # Docker ignore rules
│   ├── Dockerfile                # Frontend Docker configuration
│   ├── nginx.conf                # Nginx configuration for production
│   ├── index.html                # HTML template
│   ├── package.json              # Frontend dependencies
│   ├── tsconfig.json             # TypeScript configuration
│   ├── tsconfig.node.json        # TypeScript config for Vite
│   └── vite.config.ts            # Vite build configuration
│
├── .husky/                        # Git hooks
│   └── pre-commit                # Pre-commit hook for linting
│
├── .kiro/                         # Kiro specs directory
│   └── specs/
│       └── cpa-affiliate-network/
│           ├── requirements.md    # Requirements document
│           ├── design.md         # Design document
│           └── tasks.md          # Implementation tasks
│
├── .eslintrc.json                # Root ESLint configuration
├── .prettierrc.json              # Prettier configuration
├── .prettierignore               # Prettier ignore rules
├── .lintstagedrc.json            # Lint-staged configuration
├── .gitignore                    # Root Git ignore rules
├── docker-compose.yml            # Docker Compose configuration
├── package.json                  # Root package.json (monorepo)
├── README.md                     # Project documentation
├── SETUP.md                      # Setup instructions
└── PROJECT_STRUCTURE.md          # This file
```

## Technology Stack

### Backend
- **Runtime**: Node.js 20 LTS
- **Framework**: Express.js 4.x
- **Language**: TypeScript 5.x
- **Database**: PostgreSQL 15 (via Sequelize ORM)
- **Cache**: Redis 7
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: Joi
- **Logging**: Winston
- **Job Queue**: Bull
- **HTTP Client**: Axios
- **Payment**: Stripe SDK
- **Security**: Helmet, bcrypt, CORS

### Frontend
- **Framework**: React 18
- **Language**: TypeScript 5.x
- **UI Library**: Ant Design 5.x
- **State Management**: Redux Toolkit
- **Data Fetching**: React Query (TanStack Query)
- **Routing**: React Router v6
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Build Tool**: Vite 5.x
- **Date Handling**: Day.js

### Development Tools
- **Linting**: ESLint 8.x with TypeScript support
- **Formatting**: Prettier 3.x
- **Git Hooks**: Husky 8.x
- **Pre-commit**: lint-staged
- **Containerization**: Docker & Docker Compose

## Configuration Files

### Root Level
- **package.json**: Monorepo configuration with workspaces
- **.eslintrc.json**: Base ESLint rules for TypeScript
- **.prettierrc.json**: Code formatting rules
- **.lintstagedrc.json**: Pre-commit linting configuration
- **docker-compose.yml**: Multi-container Docker setup

### Backend
- **tsconfig.json**: TypeScript compiler options
- **.env.***: Environment-specific configuration
- **Dockerfile**: Production container image

### Frontend
- **tsconfig.json**: TypeScript compiler options for React
- **vite.config.ts**: Vite build and dev server configuration
- **nginx.conf**: Production web server configuration
- **Dockerfile**: Multi-stage build for production

## Key Features Implemented

### Monorepo Structure
- Workspace-based monorepo using npm workspaces
- Shared configuration across backend and frontend
- Independent build and development processes

### Backend Setup
- Express server with TypeScript
- Health check endpoints (/health, /ready)
- Winston logger with file and console transports
- Environment-based configuration
- Structured directory for future development

### Frontend Setup
- React 18 with TypeScript
- Ant Design UI framework integrated
- Redux Toolkit for state management
- React Query for server state
- Vite for fast development and optimized builds

### Code Quality
- ESLint for code linting
- Prettier for code formatting
- Husky for Git hooks
- lint-staged for pre-commit checks
- Consistent code style across the project

### Development Environment
- Hot reload for both backend and frontend
- Proxy configuration for API requests
- Environment variable management
- Docker support for containerized development

### Production Ready
- Docker configurations for deployment
- Multi-stage builds for optimized images
- Nginx configuration for frontend
- Environment-specific configurations
- Health check endpoints for monitoring

## Environment Variables

### Backend Environment Variables
- **Server**: NODE_ENV, PORT, FRONTEND_URL
- **Database**: DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD
- **Redis**: REDIS_HOST, REDIS_PORT, REDIS_PASSWORD
- **JWT**: JWT_SECRET, JWT_ACCESS_EXPIRATION, JWT_REFRESH_EXPIRATION
- **Rate Limiting**: RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX_REQUESTS
- **Tracking**: TRACKING_POOL_SIZE, CLICK_BATCH_SIZE
- **Payments**: STRIPE_SECRET_KEY, PAYPAL_CLIENT_ID
- **Email**: SENDGRID_API_KEY, FROM_EMAIL
- **Storage**: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_S3_BUCKET
- **Logging**: LOG_LEVEL

### Frontend Environment Variables
- **VITE_API_URL**: Backend API base URL
- **VITE_APP_NAME**: Application name
- **VITE_APP_ENV**: Environment identifier

## Scripts

### Root Level
- `npm run install:all`: Install all dependencies
- `npm run dev:backend`: Start backend dev server
- `npm run dev:frontend`: Start frontend dev server
- `npm run build:backend`: Build backend for production
- `npm run build:frontend`: Build frontend for production
- `npm run lint`: Lint all workspaces
- `npm run format`: Format code with Prettier

### Backend
- `npm run dev`: Start with hot reload
- `npm run build`: Compile TypeScript
- `npm run start`: Start production server
- `npm run lint`: Lint TypeScript files
- `npm run lint:fix`: Lint and auto-fix

### Frontend
- `npm run dev`: Start Vite dev server
- `npm run build`: Build for production
- `npm run preview`: Preview production build
- `npm run lint`: Lint React/TypeScript files
- `npm run lint:fix`: Lint and auto-fix

## Next Steps

The project structure is now ready for feature implementation. The next tasks include:

1. **Task 2**: Set up database infrastructure and core models
2. **Task 3**: Implement authentication system
3. **Task 4**: Create core API infrastructure
4. And subsequent tasks as defined in tasks.md

## Notes

- All placeholder directories contain `.gitkeep` files to ensure they're tracked by Git
- Environment files are excluded from Git (except `.env.example`)
- The project follows a clean architecture pattern with separation of concerns
- TypeScript strict mode is enabled for type safety
- The structure supports future scalability and maintainability
