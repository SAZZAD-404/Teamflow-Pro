# Core API Infrastructure Implementation

This document describes the core API infrastructure implemented for the CPA Affiliate Network Platform.

## Overview

The core API infrastructure provides a robust, secure, and scalable foundation for the platform. It includes comprehensive middleware for security, validation, error handling, rate limiting, and logging.

## Components Implemented

### 1. Middleware Stack

#### Security Middleware (`middleware/security.middleware.ts`)
- **Security Headers**: Sets CSP, X-Frame-Options, X-Content-Type-Options, etc.
- **Request Sanitization**: Removes null bytes and dangerous characters
- **Parameter Pollution Prevention**: Prevents array parameter attacks
- **CSRF Protection**: Validates CSRF tokens for state-changing requests
- **IP Whitelisting**: Restricts API access to whitelisted IPs (with CIDR support)

#### CORS Configuration (`middleware/cors.middleware.ts`)
- Configurable allowed origins
- Credentials support enabled
- Custom headers allowed (Authorization, X-Request-Id, X-API-Key)
- Preflight caching for performance

#### Rate Limiting (`middleware/rateLimiter.middleware.ts`)
Three types of rate limiters:
- **Login Rate Limiter**: 5 attempts per 15 minutes (prevents brute force)
- **API Rate Limiter**: 100 requests per minute (general API protection)
- **Tracking Rate Limiter**: 10,000 requests per minute (high-performance tracking)

#### Request Logging (`middleware/requestLogger.middleware.ts`)
- Logs all incoming requests with details
- Generates unique request IDs (UUID v4)
- Tracks request duration
- Separate error request logger for failed requests
- Integrates with Winston logger

#### Error Handling (`middleware/errorHandler.middleware.ts`)
- **Centralized Error Handler**: Consistent error response format
- **Error Codes Enum**: Standardized error codes for all error types
- **AppError Class**: Custom error class with status codes
- **Error Factory Functions**: Easy-to-use error creation functions
- **Async Handler**: Wrapper for async route handlers
- **404 Handler**: Not found error handler

Error categories:
- Authentication Errors (401)
- Authorization Errors (403)
- Validation Errors (400)
- Resource Errors (404)
- Business Logic Errors (422)
- Rate Limit Errors (429)
- Server Errors (500)

#### Validation Middleware (`middleware/validation.middleware.ts`)
- Request body validation
- Query parameter validation
- Route parameter validation
- Uses Joi schemas for validation
- Automatic sanitization and normalization
- Detailed error messages with field-level details

### 2. Validation Schemas (`utils/validationSchemas.ts`)

Comprehensive Joi schemas for:
- Authentication (login, register, refresh token)
- User management (update user, balance adjustment)
- Offers (create, update, filter)
- Payments (settings, payout request, deposit)
- Reports (query, export)
- Tracking (click, conversion)
- Postbacks (settings)
- System settings

Common schemas:
- UUID validation
- Email validation
- Password validation (min 8 chars, 1 uppercase, 1 number)
- Role validation
- Status validation
- Date range validation
- Pagination validation
- Sort validation

### 3. Sanitization Utilities (`utils/sanitization.ts`)

Input sanitization functions:
- `sanitizeString`: Removes HTML tags and encodes special characters
- `sanitizeObject`: Recursively sanitizes object properties
- `sanitizeEmail`: Validates and normalizes email addresses
- `sanitizeUrl`: Validates URLs and ensures safe protocols
- `sanitizeSqlInput`: Additional SQL injection prevention
- `isValidIp`: IP address format validation
- `sanitizeFilename`: Prevents path traversal attacks

### 4. Enhanced Logger (`utils/logger.ts`)

Winston-based logging with:
- Structured JSON logging
- Multiple transports (file, console)
- Log levels (error, warn, info, debug)
- Timestamp formatting
- Error stack traces
- Service metadata
- Environment-specific configuration

### 5. Updated Main Application (`index.ts`)

Properly ordered middleware stack:
1. Security headers (helmet + custom)
2. CORS configuration
3. Body parsing (JSON, URL-encoded, cookies)
4. Request sanitization
5. Request logging
6. Rate limiting
7. Route handlers
8. Error handlers

Health check endpoints:
- `/health`: Basic health check with uptime
- `/ready`: Readiness check with environment info

### 6. Updated Routes (`routes/auth.routes.ts`)

Enhanced authentication routes with:
- Centralized rate limiting
- Validation middleware
- Proper error handling
- Login history tracking

## Middleware Order

The middleware stack is applied in a specific order for optimal security and performance:

```
Request
  ↓
Security Headers
  ↓
CORS
  ↓
Body Parsing
  ↓
Request Sanitization
  ↓
Request Logging
  ↓
Rate Limiting
  ↓
Authentication (if required)
  ↓
Authorization (if required)
  ↓
Validation (if required)
  ↓
Route Handler
  ↓
Error Handler
  ↓
Response
```

## Error Response Format

All errors follow a consistent JSON structure:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": [
      {
        "field": "fieldName",
        "message": "Field-specific error"
      }
    ]
  },
  "timestamp": "2025-10-30T10:30:00Z",
  "requestId": "uuid-v4"
}
```

## Security Features

### Input Validation
- Joi schema validation for all inputs
- Type checking and coercion
- Length and format validation
- Whitelist-based validation

### Input Sanitization
- HTML tag removal
- Special character encoding
- SQL injection prevention (via Sequelize + sanitization)
- XSS prevention
- Path traversal prevention

### Rate Limiting
- IP-based rate limiting
- Different limits for different endpoint types
- Configurable via environment variables
- Standard rate limit headers

### Security Headers
- Content Security Policy (CSP)
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- X-XSS-Protection: 1; mode=block
- Referrer-Policy: strict-origin-when-cross-origin
- Permissions-Policy

### CSRF Protection
- Token-based CSRF protection
- Double-submit cookie pattern
- SameSite cookie attribute

### Authentication & Authorization
- JWT-based authentication
- Role-based access control
- Token expiration and refresh
- Session timeout handling

## Configuration

### Environment Variables

```env
# Server
PORT=5000
NODE_ENV=development

# Frontend
FRONTEND_URL=http://localhost:3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=cpa_network
DB_USER=postgres
DB_PASSWORD=password

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-refresh-secret
JWT_REFRESH_EXPIRES_IN=7d

# Rate Limiting
LOGIN_RATE_LIMIT_WINDOW_MS=900000
LOGIN_RATE_LIMIT_MAX_ATTEMPTS=5
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
```

## Usage Examples

### Creating Protected Routes

```typescript
import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validation.middleware';
import { asyncHandler } from '../middleware/errorHandler.middleware';
import { createOfferSchema } from '../utils/validationSchemas';

const router = Router();

router.post(
  '/offers',
  authenticate,
  requireRole('advertiser'),
  validateRequest(createOfferSchema),
  asyncHandler(async (req, res) => {
    // Handler logic
  })
);
```

### Throwing Custom Errors

```typescript
import { createError } from '../middleware/errorHandler.middleware';

// In controller or service
if (!user) {
  throw createError.notFound('User not found');
}

if (user.status === 'suspended') {
  throw createError.accountSuspended();
}

if (balance < amount) {
  throw createError.insufficientBalance();
}
```

### Validating Requests

```typescript
import { validateRequest, validateQuery } from '../middleware/validation.middleware';
import { loginSchema, paginationSchema } from '../utils/validationSchemas';

// Validate body
router.post('/login', validateRequest(loginSchema), controller.login);

// Validate query
router.get('/users', validateQuery(paginationSchema), controller.getUsers);
```

## Testing

The infrastructure can be tested using:

1. **Unit Tests**: Test individual middleware functions
2. **Integration Tests**: Test middleware stack with mock requests
3. **E2E Tests**: Test complete request/response cycles

Example test:
```typescript
import request from 'supertest';
import app from '../index';

describe('Rate Limiting', () => {
  it('should block after 5 login attempts', async () => {
    for (let i = 0; i < 5; i++) {
      await request(app).post('/api/v1/auth/login').send({
        email: 'test@example.com',
        password: 'wrong'
      });
    }

    const response = await request(app).post('/api/v1/auth/login').send({
      email: 'test@example.com',
      password: 'wrong'
    });

    expect(response.status).toBe(429);
    expect(response.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
  });
});
```

## Performance Considerations

1. **Rate Limiting**: Prevents abuse and ensures fair resource allocation
2. **Request Logging**: Minimal performance impact with async logging
3. **Validation**: Early validation prevents unnecessary processing
4. **Error Handling**: Centralized handling reduces code duplication
5. **Sanitization**: Lightweight sanitization with minimal overhead

## Security Compliance

The implementation follows OWASP security best practices:

- ✅ Input Validation (A03:2021 - Injection)
- ✅ Authentication & Authorization (A01:2021 - Broken Access Control)
- ✅ Sensitive Data Protection (A02:2021 - Cryptographic Failures)
- ✅ Security Misconfiguration (A05:2021)
- ✅ XSS Prevention (A03:2021 - Injection)
- ✅ CSRF Protection (A01:2021 - Broken Access Control)
- ✅ Rate Limiting (A04:2021 - Insecure Design)
- ✅ Logging & Monitoring (A09:2021 - Security Logging Failures)

## Requirements Satisfied

This implementation satisfies the following requirements:

- **Requirement 16.3**: Input sanitization and validation to prevent SQL injection and XSS
- **Requirement 16.4**: CSRF protection with token validation
- **Requirement 17.1**: Performance optimization with rate limiting and efficient middleware

## Next Steps

1. Install dependencies: `npm install` in backend directory
2. Configure environment variables
3. Test middleware stack with sample requests
4. Implement additional route handlers using the infrastructure
5. Add monitoring and alerting for rate limit violations
6. Configure production-ready logging (e.g., ELK stack integration)

## Maintenance

### Adding New Error Types
1. Add error code to `ErrorCode` enum
2. Create factory function in `createError`
3. Document in middleware README

### Adding New Validation Schemas
1. Create schema in `validationSchemas.ts`
2. Use with `validateRequest`, `validateQuery`, or `validateParams`
3. Test with valid and invalid inputs

### Updating Rate Limits
1. Modify limits in `rateLimiter.middleware.ts`
2. Or configure via environment variables
3. Test with load testing tools

## Documentation

- Middleware README: `backend/src/middleware/README.md`
- This document: `backend/CORE_API_INFRASTRUCTURE.md`
- API documentation: To be generated with Swagger/OpenAPI
