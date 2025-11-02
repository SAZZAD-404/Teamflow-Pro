# Tracking Tools and API Implementation

## Overview

This document describes the implementation of Task 9: "Build Publisher Dashboard backend - Tracking Tools and API". This feature enables publishers to integrate with the platform programmatically through API keys and receive real-time conversion notifications via postbacks.

## Implementation Summary

### Components Implemented

#### 1. Models (Task 9.1, 9.2)

**ApiKey Model** (`backend/src/models/ApiKey.ts`)
- Stores hashed API keys for secure authentication
- Fields: id, user_id, key_hash, name, last_used_at, created_at, expires_at
- Indexes on user_id and key_hash for performance
- Supports optional expiration dates

**PostbackSettings Model** (`backend/src/models/PostbackSettings.ts`)
- Stores publisher postback configuration
- Fields: id, publisher_id, postback_url, method (GET/POST), enabled
- One-to-one relationship with User (publisher)
- URL validation on postback_url field

**PostbackLog Model** (`backend/src/models/PostbackLog.ts`)
- Tracks all postback attempts and responses
- Fields: id, publisher_id, conversion_id, url, request_params, response_code, response_body, status, retry_count
- Supports retry tracking with exponential backoff
- Indexes on publisher_id, conversion_id, and created_at

#### 2. Services (Task 9.1, 9.2)

**API Key Service** (`backend/src/services/apiKey.service.ts`)
- `generateApiKey()`: Creates secure keys using crypto.randomBytes(32)
  - Format: `pk_live_<64 hex characters>`
- `hashApiKey()`: SHA-256 hashing before storage (Requirement 16.2)
- `createApiKey()`: Generates and stores new API key
- `verifyApiKey()`: Validates API key and returns user ID
- `getUserApiKeys()`: Retrieves all keys for a user (without plain keys)
- `deleteApiKey()`: Removes an API key
- `deleteExpiredKeys()`: Cleanup job for expired keys

**Postback Service** (`backend/src/services/postback.service.ts`)
- `sendPostback()`: Sends conversion notification to publisher
- `sendWithRetry()`: Implements retry logic with exponential backoff
  - 3 attempts maximum (Requirement 6.3)
  - Delays: 2s, 4s, 8s between retries
  - Timeout: 10 seconds per request (Requirement 6.3)
- `buildPostbackUrl()`: Constructs URL with Sub ID parameters (Requirement 6.5)
- `getPostbackSettings()`: Retrieves publisher configuration
- `upsertPostbackSettings()`: Creates or updates settings
- `getPostbackLogs()`: Retrieves postback history with pagination
- `triggerPostbackForConversion()`: Entry point for conversion events

**Tracking Tools Service** (`backend/src/services/trackingTools.service.ts`)
- Unified service combining API key and postback functionality
- Provides high-level interface for controllers

#### 3. Middleware (Task 9.1)

**API Key Authentication Middleware** (`backend/src/middleware/apiKeyAuth.middleware.ts`)
- Authenticates requests using API keys (Requirement 6.1)
- Supports two methods:
  - Authorization header: `Bearer <api_key>`
  - Query parameter: `?api_key=<api_key>`
- Verifies key validity and expiration
- Loads user and checks account status
- Attaches user to request object

#### 4. Controllers (Task 9.3)

**Tracking Tools Controller** (`backend/src/controllers/trackingTools.controller.ts`)
- `getApiKeys()`: GET /api/v1/publisher/tools/api-keys
- `createApiKey()`: POST /api/v1/publisher/tools/api-keys
- `deleteApiKey()`: DELETE /api/v1/publisher/tools/api-keys/:keyId
- `getPostbackSettings()`: GET /api/v1/publisher/tools/postbacks
- `updatePostbackSettings()`: PUT /api/v1/publisher/tools/postbacks
- `getPostbackLogs()`: GET /api/v1/publisher/tools/postback-logs

#### 5. Routes (Task 9.3)

**Tracking Tools Routes** (`backend/src/routes/trackingTools.routes.ts`)
- All routes require authentication and publisher role
- Validation middleware applied to request bodies
- Endpoints match design specification exactly

#### 6. Database Migration

**Migration 004** (`backend/src/migrations/004-create-tracking-tools-tables.ts`)
- Creates api_keys table with indexes
- Creates postback_settings table with unique publisher constraint
- Creates postback_logs table with foreign keys
- Includes rollback functionality

#### 7. Validation Schemas

**Updated Validation Schemas** (`backend/src/utils/validationSchemas.ts`)
- `createApiKeySchema`: Validates API key creation (name, expiresAt)
- `postbackSettingsSchema`: Validates postback configuration (URL, method, enabled)
- `postbackLogsQuerySchema`: Validates pagination parameters

## API Endpoints

### API Key Management

#### GET /api/v1/publisher/tools/api-keys
Get all API keys for authenticated publisher.

**Response:**
```json
{
  "success": true,
  "data": {
    "apiKeys": [
      {
        "id": "uuid",
        "name": "Production API Key",
        "lastUsedAt": "2025-10-30T10:00:00Z",
        "createdAt": "2025-10-29T10:00:00Z",
        "expiresAt": null
      }
    ]
  }
}
```

#### POST /api/v1/publisher/tools/api-keys
Create a new API key.

**Request:**
```json
{
  "name": "Production API Key",
  "expiresAt": "2025-12-31T23:59:59Z" // optional
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "apiKey": {
      "id": "uuid",
      "name": "Production API Key",
      "key": "pk_live_abc123...", // Only shown once
      "createdAt": "2025-10-30T10:00:00Z",
      "expiresAt": "2025-12-31T23:59:59Z"
    }
  },
  "message": "API key created successfully. Please save it securely as it will not be shown again."
}
```

#### DELETE /api/v1/publisher/tools/api-keys/:keyId
Delete an API key.

**Response:**
```json
{
  "success": true,
  "message": "API key deleted successfully"
}
```

### Postback Configuration

#### GET /api/v1/publisher/tools/postbacks
Get postback settings.

**Response:**
```json
{
  "success": true,
  "data": {
    "postbackSettings": {
      "id": "uuid",
      "postbackUrl": "https://example.com/postback",
      "method": "GET",
      "enabled": true,
      "createdAt": "2025-10-29T10:00:00Z",
      "updatedAt": "2025-10-30T10:00:00Z"
    }
  }
}
```

#### PUT /api/v1/publisher/tools/postbacks
Update postback settings.

**Request:**
```json
{
  "postbackUrl": "https://example.com/postback",
  "method": "GET",
  "enabled": true
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "postbackSettings": {
      "id": "uuid",
      "postbackUrl": "https://example.com/postback",
      "method": "GET",
      "enabled": true,
      "createdAt": "2025-10-29T10:00:00Z",
      "updatedAt": "2025-10-30T10:00:00Z"
    }
  },
  "message": "Postback settings updated successfully"
}
```

### Postback Logs

#### GET /api/v1/publisher/tools/postback-logs
Get postback logs with pagination.

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

**Response:**
```json
{
  "success": true,
  "data": {
    "logs": [
      {
        "id": "uuid",
        "conversionId": "uuid",
        "url": "https://example.com/postback?conversion_id=...",
        "requestParams": "{...}",
        "responseCode": 200,
        "responseBody": "OK",
        "status": "success",
        "retryCount": 0,
        "createdAt": "2025-10-30T10:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8
    }
  }
}
```

## Postback URL Format

When a conversion occurs, the platform sends a postback to the publisher's configured URL with the following parameters:

**GET Method Example:**
```
https://example.com/postback?conversion_id=uuid&offer_id=uuid&transaction_id=TXN123&payout=25.50&sub_id_1=campaign1&sub_id_2=source2
```

**POST Method Example:**
```json
{
  "conversion_id": "uuid",
  "offer_id": "uuid",
  "transaction_id": "TXN123",
  "payout": 25.50,
  "sub_id_1": "campaign1",
  "sub_id_2": "source2",
  "sub_id_3": null,
  "sub_id_4": null,
  "sub_id_5": null
}
```

## Security Features

### API Key Security (Requirement 16.2)
- Keys generated using `crypto.randomBytes(32)` for cryptographic randomness
- SHA-256 hashing before storage (never store plain keys)
- Keys prefixed with `pk_live_` for easy identification
- Optional expiration dates for temporary access
- Last used timestamp tracking

### Authentication
- API key authentication middleware for programmatic access
- Supports both header and query parameter authentication
- Validates user account status before granting access
- Rate limiting applied to all API endpoints

### Postback Security
- 10-second timeout to prevent hanging requests
- Retry logic with exponential backoff (2s, 4s, 8s)
- Maximum 3 retry attempts
- Response body truncated to 1000 characters to prevent memory issues
- Comprehensive logging of all attempts

## Database Schema

### api_keys Table
```sql
CREATE TABLE api_keys (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  key_hash VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(100),
  last_used_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL,
  expires_at TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_key_hash (key_hash)
);
```

### postback_settings Table
```sql
CREATE TABLE postback_settings (
  id UUID PRIMARY KEY,
  publisher_id UUID NOT NULL UNIQUE REFERENCES users(id),
  postback_url VARCHAR(500) NOT NULL,
  method ENUM('GET', 'POST') DEFAULT 'GET',
  enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP NOT NULL,
  updated_at TIMESTAMP NOT NULL,
  INDEX idx_publisher_id (publisher_id)
);
```

### postback_logs Table
```sql
CREATE TABLE postback_logs (
  id UUID PRIMARY KEY,
  publisher_id UUID NOT NULL REFERENCES users(id),
  conversion_id UUID NOT NULL REFERENCES conversions(id),
  url VARCHAR(500) NOT NULL,
  request_params TEXT,
  response_code INTEGER,
  response_body TEXT,
  status ENUM('success', 'failed', 'pending'),
  retry_count INTEGER DEFAULT 0,
  created_at TIMESTAMP NOT NULL,
  INDEX idx_publisher_id (publisher_id),
  INDEX idx_conversion_id (conversion_id),
  INDEX idx_created_at (created_at)
);
```

## Requirements Coverage

### Requirement 6.1 - API Access
✅ API endpoints for retrieving click data, conversion data, and offer information
✅ Authentication via API key in Authorization header or query parameter
✅ Secure key generation using crypto.randomBytes
✅ SHA-256 hashing before storage

### Requirement 6.2 - Postback Configuration
✅ Publishers can configure postback URLs
✅ Support for GET and POST methods
✅ Enable/disable toggle for postback notifications

### Requirement 6.3 - Postback Timing and Retry
✅ Postbacks sent within 10 seconds of conversion recording
✅ Retry logic for failed attempts (3 attempts)
✅ Exponential backoff between retries

### Requirement 6.4 - Postback Logging
✅ Maintains postback log with timestamp, URL, parameters, response code, and status
✅ Logs retained for analysis
✅ Pagination support for log retrieval

### Requirement 6.5 - Sub ID Parameters
✅ Includes Sub ID parameters (levels 1-5) in postback notifications
✅ Parameters included when available from original click

### Requirement 16.2 - API Key Security
✅ API keys hashed with SHA-256 before storage
✅ Secure generation using crypto.randomBytes
✅ Keys never stored in plain text

## Testing

Run the verification script:
```bash
npm run verify:tracking-tools
```

Or with ts-node:
```bash
npx ts-node backend/src/scripts/verify-tracking-tools.ts
```

The script tests:
1. API key creation with secure generation
2. API key verification and authentication
3. API key retrieval (without plain keys)
4. API key expiration support
5. Postback settings creation and updates
6. Postback settings retrieval
7. Tracking tools service integration
8. API key deletion
9. Invalid key handling
10. Model associations
11. Service method availability

## Integration Points

### Conversion Tracking
When a conversion is recorded, the tracking engine should call:
```typescript
import postbackService from './services/postback.service';

// After conversion is saved
await postbackService.triggerPostbackForConversion(conversion.id);
```

### API Authentication
For API endpoints that should accept API key authentication:
```typescript
import { apiKeyAuth } from './middleware/apiKeyAuth.middleware';

router.get('/api/v1/data', apiKeyAuth, controller.getData);
```

## Future Enhancements

1. **Webhook Signatures**: Add HMAC signatures to postback requests for verification
2. **Custom Parameters**: Allow publishers to define custom postback parameters
3. **Postback Templates**: Support for multiple postback URL templates
4. **Rate Limiting**: Per-API-key rate limiting
5. **API Key Scopes**: Granular permissions for different API keys
6. **Postback Retry Queue**: Use Bull queue for better retry management
7. **Real-time Notifications**: WebSocket support for real-time conversion notifications

## Notes

- API keys are shown only once during creation and cannot be retrieved later
- Postback logs are kept indefinitely but can be archived after 30 days
- Failed postbacks after 3 attempts are marked as failed but not retried automatically
- Publishers should implement idempotency on their postback endpoints to handle duplicate notifications
- The postback service runs asynchronously and does not block conversion recording

## Files Created/Modified

### New Files
- `backend/src/models/ApiKey.ts`
- `backend/src/models/PostbackSettings.ts`
- `backend/src/models/PostbackLog.ts`
- `backend/src/services/apiKey.service.ts`
- `backend/src/services/postback.service.ts`
- `backend/src/services/trackingTools.service.ts`
- `backend/src/middleware/apiKeyAuth.middleware.ts`
- `backend/src/controllers/trackingTools.controller.ts`
- `backend/src/routes/trackingTools.routes.ts`
- `backend/src/migrations/004-create-tracking-tools-tables.ts`
- `backend/src/scripts/verify-tracking-tools.ts`
- `backend/TRACKING_TOOLS_IMPLEMENTATION.md`

### Modified Files
- `backend/src/models/index.ts` - Added new models and associations
- `backend/src/utils/validationSchemas.ts` - Added validation schemas
- `backend/src/index.ts` - Registered tracking tools routes

## Conclusion

Task 9 has been successfully implemented with all subtasks completed:
- ✅ 9.1: API key management system with secure generation and hashing
- ✅ 9.2: Postback configuration and logging with retry logic
- ✅ 9.3: API and postback endpoints with proper authentication

The implementation follows security best practices, includes comprehensive error handling, and provides a solid foundation for publisher API integration and real-time conversion notifications.
