# Middleware Documentation

This directory contains all middleware components for the CPA Affiliate Network API.

## Middleware Stack Order

The middleware is applied in the following order (as configured in `src/index.ts`):

1. **Security Headers** (`helmet` + `setSecurityHeaders`)
   - Sets security-related HTTP headers
   - Prevents common vulnerabilities (XSS, clickjacking, etc.)

2. **CORS** (`corsMiddleware`)
   - Configures Cross-Origin Resource Sharing
   - Allows requests from whitelisted origins

3. **Body Parsing** (`express.json`, `express.urlencoded`, `cookie-parser`)
   - Parses JSON and URL-encoded request bodies
   - Parses cookies

4. **Request Sanitization** (`sanitizeRequest`, `preventParameterPollution`)
   - Removes null bytes and dangerous characters
   - Prevents parameter pollution attacks

5. **Request Logging** (`requestLogger`)
   - Logs all incoming requests with details
   - Generates unique request IDs

6. **Rate Limiting** (`apiRateLimiter`, `loginRateLimiter`, `trackingRateLimiter`)
   - Prevents abuse and brute force attacks
   - Different limits for different endpoint types

7. **Authentication** (`authenticate`)
   - Verifies JWT tokens
   - Extracts user information

8. **Authorization** (`requireRole`)
   - Checks user permissions
   - Enforces role-based access control

9. **Validation** (`validateRequest`, `validateQuery`, `validateParams`)
   - Validates request data against Joi schemas
   - Sanitizes and normalizes input

10. **Error Handling** (`errorRequestLogger`, `notFoundHandler`, `errorHandler`)
    - Catches and formats errors
    - Logs error details
    - Returns consistent error responses

## Middleware Components

### Authentication & Authorization

#### `auth.middleware.ts`
- `authenticate`: Verifies JWT token and extracts user
- `requireRole`: Checks if user has required role
- `optionalAuth`: Makes authentication optional

**Usage:**
```typescript
router.get('/protected', authenticate, controller.method);
router.get('/admin', authenticate, requireRole('admin'), controller.method);
```

### Rate Limiting

#### `rateLimiter.middleware.ts`
- `loginRateLimiter`: 5 attempts per 15 minutes
- `apiRateLimiter`: 100 requests per minute
- `trackingRateLimiter`: 10,000 requests per minute

**Usage:**
```typescript
router.post('/login', loginRateLimiter, controller.login);
```

### Validation

#### `validation.middleware.ts`
- `validateRequest`: Validates request body
- `validateQuery`: Validates query parameters
- `validateParams`: Validates route parameters

**Usage:**
```typescript
import { loginSchema } from '../utils/validationSchemas';

router.post('/login', validateRequest(loginSchema), controller.login);
```

### Security

#### `security.middleware.ts`
- `setSecurityHeaders`: Sets security HTTP headers
- `sanitizeRequest`: Removes dangerous characters
- `preventParameterPollution`: Prevents array parameter attacks
- `csrfProtection`: Validates CSRF tokens
- `ipWhitelist`: Restricts access to whitelisted IPs

**Usage:**
```typescript
// Applied globally in index.ts
app.use(setSecurityHeaders);
app.use(sanitizeRequest);

// For specific routes
router.post('/sensitive', csrfProtection, controller.method);
```

### Error Handling

#### `errorHandler.middleware.ts`
- `errorHandler`: Global error handler
- `notFoundHandler`: 404 handler
- `asyncHandler`: Wraps async functions
- `AppError`: Custom error class
- `createError`: Error factory functions

**Usage:**
```typescript
import { createError, asyncHandler } from '../middleware/errorHandler.middleware';

// Throw custom errors
throw createError.invalidCredentials('Wrong password');
throw createError.notFound('User not found');

// Wrap async handlers
router.get('/users', asyncHandler(async (req, res) => {
  const users = await User.findAll();
  res.json(users);
}));
```

### Logging

#### `requestLogger.middleware.ts`
- `requestLogger`: Logs all requests
- `errorRequestLogger`: Logs failed requests

**Usage:**
```typescript
// Applied globally in index.ts
app.use(requestLogger);
```

### CORS

#### `cors.middleware.ts`
- `corsMiddleware`: Configures CORS
- `corsOptions`: CORS configuration object

**Configuration:**
- Allowed origins from environment variables
- Credentials enabled
- Custom headers allowed

### Login History

#### `loginHistory.middleware.ts`
- `loginHistoryMiddleware`: Records login attempts

**Usage:**
```typescript
router.post('/login', controller.login, loginHistoryMiddleware);
```

## Error Codes

All errors follow a consistent format with specific error codes:

### Authentication Errors (401)
- `INVALID_CREDENTIALS`: Wrong email/password
- `TOKEN_EXPIRED`: JWT token expired
- `TOKEN_INVALID`: Malformed token
- `ACCOUNT_SUSPENDED`: Account suspended

### Authorization Errors (403)
- `INSUFFICIENT_PERMISSIONS`: Missing required role
- `RESOURCE_FORBIDDEN`: Access denied

### Validation Errors (400)
- `VALIDATION_ERROR`: Request validation failed
- `INVALID_PARAMETERS`: Invalid parameters
- `DUPLICATE_ENTRY`: Resource already exists

### Resource Errors (404)
- `RESOURCE_NOT_FOUND`: Resource not found

### Business Logic Errors (422)
- `INSUFFICIENT_BALANCE`: Not enough funds
- `DAILY_CAP_REACHED`: Conversion cap exceeded
- `OFFER_NOT_APPROVED`: Not approved for offer
- `DUPLICATE_CONVERSION`: Conversion already recorded

### Rate Limit Errors (429)
- `RATE_LIMIT_EXCEEDED`: Too many requests

### Server Errors (500)
- `INTERNAL_SERVER_ERROR`: Unexpected error
- `DATABASE_ERROR`: Database operation failed
- `EXTERNAL_SERVICE_ERROR`: Third-party service error

## Best Practices

1. **Always use `asyncHandler`** for async route handlers
2. **Use factory functions** from `createError` for consistent errors
3. **Apply rate limiting** to all public endpoints
4. **Validate all inputs** using Joi schemas
5. **Use authentication middleware** for protected routes
6. **Log errors appropriately** (error level for 5xx, warn for 4xx)
7. **Return consistent error responses** using the error handler
8. **Sanitize user inputs** to prevent XSS and injection attacks

## Environment Variables

Configure middleware behavior with these environment variables:

```env
# CORS
FRONTEND_URL=http://localhost:3000

# Rate Limiting
LOGIN_RATE_LIMIT_WINDOW_MS=900000
LOGIN_RATE_LIMIT_MAX_ATTEMPTS=5
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-refresh-secret
JWT_REFRESH_EXPIRES_IN=7d

# Logging
LOG_LEVEL=info
```
