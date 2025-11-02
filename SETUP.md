# Setup Guide

This guide will help you set up the CPA Affiliate Network Platform for development.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** >= 20.0.0 ([Download](https://nodejs.org/))
- **npm** >= 10.0.0 (comes with Node.js)
- **PostgreSQL** >= 15 ([Download](https://www.postgresql.org/download/))
- **Redis** >= 7 ([Download](https://redis.io/download))
- **Git** ([Download](https://git-scm.com/downloads))

## Step-by-Step Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd cpa-affiliate-network
```

### 2. Install Dependencies

Install all dependencies for the monorepo:

```bash
npm run install:all
```

This will install:
- Root dependencies (ESLint, Prettier, Husky)
- Backend dependencies (Express, TypeScript, etc.)
- Frontend dependencies (React, Ant Design, etc.)

### 3. Set Up Git Hooks

Initialize Husky for Git hooks:

```bash
npx husky install
```

This enables automatic linting and formatting on commit.

### 4. Configure Backend Environment

Navigate to the backend directory and set up environment variables:

```bash
cd backend
cp .env.example .env
```

Edit `.env` and configure the following:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=cpa_network_dev
DB_USER=postgres
DB_PASSWORD=your_postgres_password

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT Configuration
JWT_SECRET=generate-a-secure-random-string-here

# Payment Gateways (use test keys)
STRIPE_SECRET_KEY=sk_test_your_stripe_test_key
PAYPAL_CLIENT_ID=your_paypal_sandbox_client_id
PAYPAL_CLIENT_SECRET=your_paypal_sandbox_secret

# Email Service
SENDGRID_API_KEY=your_sendgrid_api_key
FROM_EMAIL=noreply@localhost

# AWS S3 (optional for development)
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_S3_BUCKET=cpa-network-dev
```

### 5. Set Up PostgreSQL Database

Create the development database:

```bash
# Using psql
psql -U postgres
CREATE DATABASE cpa_network_dev;
\q

# Or using createdb command
createdb -U postgres cpa_network_dev
```

### 6. Start Redis

Make sure Redis is running:

```bash
# On macOS with Homebrew
brew services start redis

# On Linux
sudo systemctl start redis

# On Windows
# Start Redis from the installation directory or use WSL
```

### 7. Verify Setup

Check that PostgreSQL and Redis are running:

```bash
# Check PostgreSQL
psql -U postgres -c "SELECT version();"

# Check Redis
redis-cli ping
# Should return: PONG
```

### 8. Start Development Servers

Open two terminal windows:

**Terminal 1 - Backend:**
```bash
npm run dev:backend
```

The backend API will start on http://localhost:5000

**Terminal 2 - Frontend:**
```bash
npm run dev:frontend
```

The frontend will start on http://localhost:3000

### 9. Verify Installation

Open your browser and navigate to:
- Frontend: http://localhost:3000
- Backend Health Check: http://localhost:5000/health

You should see the welcome page and a successful health check response.

## Using Docker (Alternative)

If you prefer to use Docker for development:

### 1. Install Docker

- **Docker Desktop** ([Download](https://www.docker.com/products/docker-desktop))

### 2. Start All Services

```bash
docker-compose up -d
```

This will start:
- PostgreSQL on port 5432
- Redis on port 6379
- Backend API on port 5000
- Frontend on port 3000

### 3. View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
```

### 4. Stop Services

```bash
docker-compose down
```

## Troubleshooting

### Port Already in Use

If you get a "port already in use" error:

```bash
# Find process using port 5000 (backend)
lsof -i :5000
# Or on Windows
netstat -ano | findstr :5000

# Kill the process
kill -9 <PID>
```

### Database Connection Error

- Verify PostgreSQL is running
- Check database credentials in `.env`
- Ensure the database exists

### Redis Connection Error

- Verify Redis is running: `redis-cli ping`
- Check Redis host and port in `.env`

### Module Not Found Errors

```bash
# Clean install
rm -rf node_modules package-lock.json
rm -rf backend/node_modules backend/package-lock.json
rm -rf frontend/node_modules frontend/package-lock.json
npm run install:all
```

### TypeScript Errors

```bash
# Rebuild TypeScript
cd backend
npm run build
```

## Next Steps

After successful setup:

1. Review the [README.md](./README.md) for project overview
2. Check the [requirements document](./.kiro/specs/cpa-affiliate-network/requirements.md)
3. Review the [design document](./.kiro/specs/cpa-affiliate-network/design.md)
4. Start implementing tasks from [tasks.md](./.kiro/specs/cpa-affiliate-network/tasks.md)

## Development Workflow

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make your changes
3. Lint and format: `npm run lint && npm run format`
4. Commit changes (pre-commit hooks will run automatically)
5. Push and create a pull request

## Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [Ant Design Documentation](https://ant.design/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [Sequelize Documentation](https://sequelize.org/)
- [Redux Toolkit Documentation](https://redux-toolkit.js.org/)

## Support

For issues or questions, please refer to the project documentation or contact the development team.
