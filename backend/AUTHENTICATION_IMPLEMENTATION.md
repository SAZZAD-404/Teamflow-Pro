# Authentication System Implementation

## Overview

This document describes the complete implementation of the authentication system for the CPA Affiliate Network Platform, covering JWT-based authentication, role-based authorization, and login history tracking.

## Implemented Components

### 1. Authentication Service (`src/services/auth.service.ts`)

**Features:**
- Password hashing using bcrypt with work factor 12
- JWT token generation (access token: 15 minutes, refresh token: 7 days)
- Token verification and refresh logic
- User registration and login
- User retrieval by ID

**Key Methods:**
- `hashPassword(password)` - Hash passwords with bcrypt
- `comparePassword(password, hash)` - Verify passwords
- `generateAccessToken(userId, email, role)` - Create 15-minute access tokens
- `generateRefreshToken(userId, email, role)` - Create 7-day refresh tokens
- `verifyToken(token)` - Verify and decode JWT tokens
- `refreshAccessToken(refreshToken)` - Generate new tokens from refresh token
- `register(data)` - Register new users
- `login(email, password)` - Authenticate users
- `getUserById(userId)` - Retrieve user information

### 2. Authentication Controller (`src/controllers/auth.controller.ts`)

**Endpoints Implemented:**
- `POST /api/v1/auth/register` - User registration with role selection
- `POST /api/v1/auth/login` - User login with credentials
- `POST /api/v1/auth/logout` - User logout (token invalidation)
- `POST /api/v1/auth/refresh-token` - Refresh access token
- `GET /api/v1/auth/me` - Get current user information

**Error Handling:**
- Duplicate email detection (409 Conflict)
- Invalid credentials (401 Unauthorized)
- Account suspension/ban detection (403 Forbidden)
- Token expiration and validation errors

### 3. Authentication Middleware (`src/middleware/auth.middleware.ts`)

**Features:**
- JWT token verification from Authorization header
- User authentication state management
- Session timeout handling (24-hour inactivity)
- Account status validation
- Role-based authorization guards

**Middleware Functions:**
- `authenticate` - Verify JWT and attach user to request
- `authorize(...roles)` - Check user has required role
- `requirePublisher` - Publisher-only access
- `requireAdvertiser` - Advertiser-only access
- `requireAdmin` - Admin-only access
- `requirePublisherOrAdmin` - Publisher or Admin access
- `requireAdvertiserOrAdmin` - Advertiser or Admin access

### 4. Validation Middleware (`src/middleware/validation.middleware.ts`)

**Features:**
- Request body validation using Joi schemas
- Query parameter validation
- Route parameter validation
- Detailed error messages with field-level feedback

**Validation Schemas:**
- `registerSchema` - Email, password (8+ chars, 1 uppercase, 1 number), role, optional names
- `loginSchema` - Email and password
- `refreshTokenSchema` - Refresh token

### 5. Login History Tracking

**Components:**
- `LoginHistory` model (`src/models/LoginHistory.ts`)
- Login history service (`src/services/loginHistory.service.ts`)
- Login history controller (`src/controllers/loginHistory.controller.ts`)
- Login history middleware (`src/middleware/loginHistory.middleware.ts`)

**Features:**
- Track successful and failed login attempts
- Record IP address and user agent
- Timestamp all login events
- API endpoint to retrieve login history: `GET /api/v1/auth/login-history`

**Database Schema:**
```sql
CREATE TABLE login_history (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  ip_address INET,
  user_agent TEXT,
  status ENUM('success', 'failed'),
  created_at TIMESTAMP
);
```

### 6. Rate Limiting

**Configuration:**
- Login endpoint: 5 attempts per 15 minutes per IP
- Other auth endpoints: 100 requests per minute per IP
- Configurable via environment variables

**Environment Variables:**
- `LOGIN_RATE_LIMIT_WINDOW_MS` - Login rate limit window (default: 900000ms = 15 min)
- `LOGIN_RATE_LIMIT_MAX_ATTEMPTS` - Max login attempts (default: 5)
- `RATE_LIMIT_WINDOW_MS` - General rate limit window (default: 60000ms = 1 min)
- `RATE_LIMIT_MAX_REQUESTS` - Max general requests (default: 100)

### 7. Error Handling

**Global Error Handler (`src/middleware/errorHandler.middleware.ts`):**
- Centralized error response formatting
- Structured error logging
- Request ID tracking
- 404 Not Found handler

**Error Response Format:**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error message",
    "details": []
  },
  "timestamp": "2025-10-29T10:30:00Z",
  "requestId": "req_abc123"
}
```

### 8. Database Migration

**Updated Migration (`src/migrations/001-create-core-tables.ts`):**
- Added `login_history` table creation
- Indexes on `user_id` and `created_at` for performance
- Foreign key relationship with users table

## Security Features

### Password Security
- bcrypt hashing with work factor 12
- Minimum 8 characters, 1 uppercase, 1 number requirement
- Password never returned in API responses

### Token Security
- JWT with 15-minute access token expiration
- 7-day refresh token for token renewal
- Token type validation (access vs refresh)
- Issuer and subject claims for additional security

### Session Management
- 24-hour inactivity timeout
- Last login timestamp tracking
- Account status validation on every request

### Rate Limiting
- Brute force protection on login endpoint
- General API rate limiting
- Configurable limits per environment

### Input Validation
- Joi schema validation for all inputs
- Email format validation
- Role validation against enum values
- SQL injection prevention via Sequelize ORM

## API Endpoints

### Authentication Routes (`/api/v1/auth`)

#### 1. Register User
```
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123",
  "role": "publisher",
  "first_name": "John",
  "last_name": "Doe",
  "company_name": "Example Corp"
}

Response: 201 Created
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { ... },
    "tokens": {
      "accessToken": "...",
      "refreshToken": "..."
    }
  }
}
```

#### 2. Login
```
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123"
}

Response: 200 OK
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "tokens": {
      "accessToken": "...",
      "refreshToken": "..."
    }
  }
}
```

#### 3. Logout
```
POST /api/v1/auth/logout
Authorization: Bearer <access_token>

Response: 200 OK
{
  "success": true,
  "message": "Logout successful"
}
```

#### 4. Refresh Token
```
POST /api/v1/auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "..."
}

Response: 200 OK
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "tokens": {
      "accessToken": "...",
      "refreshToken": "..."
    }
  }
}
```

#### 5. Get Current User
```
GET /api/v1/auth/me
Authorization: Bearer <access_token>

Response: 200 OK
{
  "success": true,
  "data": {
    "user": {
      "id": "...",
      "email": "...",
      "role": "publisher",
      "status": "active",
      ...
    }
  }
}
```

#### 6. Get Login History
```
GET /api/v1/auth/login-history?limit=50&offset=0
Authorization: Bearer <access_token>

Response: 200 OK
{
  "success": true,
  "data": {
    "loginHistory": [
      {
        "id": "...",
        "user_id": "...",
        "ip_address": "192.168.1.1",
        "user_agent": "Mozilla/5.0...",
        "status": "success",
        "created_at": "2025-10-29T10:30:00Z"
      }
    ],
    "pagination": {
      "total": 100,
      "limit": 50,
      "offset": 0
    }
  }
}
```

## Testing the Implementation

### Prerequisites
1. Install dependencies: `npm install`
2. Set up PostgreSQL database
3. Configure environment variables in `.env.development`
4. Run migrations: `npm run migrate:up`

### Manual Testing

#### 1. Test User Registration
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "publisher@test.com",
    "password": "Test1234",
    "role": "publisher",
    "first_name": "Test",
    "last_name": "Publisher"
  }'
```

#### 2. Test Login
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "publisher@test.com",
    "password": "Test1234"
  }'
```

#### 3. Test Get Current User
```bash
curl -X GET http://localhost:5000/api/v1/auth/me \
  -H "Authorization: Bearer <access_token>"
```

#### 4. Test Token Refresh
```bash
curl -X POST http://localhost:5000/api/v1/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "<refresh_token>"
  }'
```

#### 5. Test Login History
```bash
curl -X GET http://localhost:5000/api/v1/auth/login-history \
  -H "Authorization: Bearer <access_token>"
```

#### 6. Test Rate Limiting
```bash
# Try logging in 6 times with wrong password
for i in {1..6}; do
  curl -X POST http://localhost:5000/api/v1/auth/login \
    -H "Content-Type: application/json" \
    -d '{
      "email": "test@test.com",
      "password": "wrong"
    }'
done
```

## Requirements Coverage

### Requirement 1.1 - User Authentication and Role Management ✓
- JWT-based authentication implemented
- Role-based access control (publisher, advertiser, admin)
- User registration with role selection
- Secure login with password verification

### Requirement 1.2 - Role-Based Access Control ✓
- Authorization middleware with role guards
- Separate access for publishers, advertisers, and admins
- Middleware functions for each role combination

### Requirement 1.3 - Login History ✓
- LoginHistory model with timestamp and IP tracking
- Successful and failed login attempt logging
- API endpoint to retrieve login history

### Requirement 1.4 - Rate Limiting ✓
- 5 login attempts per 15 minutes per IP
- Configurable rate limits via environment variables
- Separate limits for login vs general API endpoints

### Requirement 1.5 - Session Timeout ✓
- 24-hour inactivity timeout implemented
- Last login timestamp tracking
- Session validation on every authenticated request

### Requirement 16.1 - Data Encryption ✓
- bcrypt password hashing with work factor 12
- JWT tokens for secure authentication
- Password never stored in plain text

### Requirement 16.2 - Secure Token Management ✓
- JWT with short-lived access tokens (15 minutes)
- Long-lived refresh tokens (7 days)
- Token type validation
- Issuer and subject claims

## Next Steps

1. **Install Dependencies**: Run `npm install` in the backend directory
2. **Database Setup**: Ensure PostgreSQL is running and configured
3. **Run Migrations**: Execute `npm run migrate:up` to create tables
4. **Start Server**: Run `npm run dev` to start the development server
5. **Test Endpoints**: Use the curl commands above or Postman to test
6. **Integration**: Connect frontend authentication components to these endpoints

## Files Created/Modified

### New Files
- `src/services/auth.service.ts` - Authentication business logic
- `src/controllers/auth.controller.ts` - Authentication API handlers
- `src/routes/auth.routes.ts` - Authentication route definitions
- `src/middleware/auth.middleware.ts` - JWT verification and authorization
- `src/middleware/validation.middleware.ts` - Request validation
- `src/middleware/loginHistory.middleware.ts` - Login tracking
- `src/middleware/errorHandler.middleware.ts` - Global error handling
- `src/models/LoginHistory.ts` - Login history data model
- `src/services/loginHistory.service.ts` - Login history business logic
- `src/controllers/loginHistory.controller.ts` - Login history API handlers
- `src/utils/validation.ts` - Joi validation schemas

### Modified Files
- `src/index.ts` - Added auth routes and error handlers
- `src/models/index.ts` - Added LoginHistory model and associations
- `src/migrations/001-create-core-tables.ts` - Added login_history table

## Notes

- All passwords are hashed with bcrypt (work factor 12) before storage
- JWT tokens include user ID, email, and role in the payload
- Rate limiting is applied at the route level using express-rate-limit
- Login history is logged asynchronously to avoid blocking requests
- Error responses follow a consistent format across all endpoints
- All sensitive data is excluded from API responses (password_hash)
- Session timeout is checked on every authenticated request
- Token refresh allows seamless user experience without frequent re-login
