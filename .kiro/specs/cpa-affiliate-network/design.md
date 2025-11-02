# Design Document

## Overview

The White-Label CPA Affiliate Network Platform is a multi-tenant web application that connects Advertisers with Publishers through a managed marketplace. The platform uses a three-tier architecture with a React-based frontend, Node.js/Express backend API, and PostgreSQL database. A dedicated high-performance tracking engine handles click and conversion events independently to ensure scalability and reliability.

### Key Design Principles

1. **Role-Based Architecture**: Clear separation of concerns for Publisher, Advertiser, and Admin interfaces
2. **API-First Design**: All functionality exposed through RESTful APIs for flexibility and integration
3. **Real-Time Performance**: Sub-5-minute data latency for critical metrics
4. **Scalable Tracking**: Dedicated tracking infrastructure to handle high-volume traffic
5. **Security by Default**: OWASP compliance, encryption, and comprehensive audit logging

## Architecture

### System Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        PUB[Publisher Dashboard]
        ADV[Advertiser Dashboard]
        ADM[Admin Dashboard]
    end
    
    subgraph "API Gateway Layer"
        NGINX[NGINX Load Balancer]
        AUTH[Auth Middleware]
    end
    
    subgraph "Application Layer"
        API[Express API Server]
        TRACK[Tracking Engine]
        WORKER[Background Workers]
    end
    
    subgraph "Data Layer"
        PG[(PostgreSQL)]
        REDIS[(Redis Cache)]
        S3[S3 Storage]
    end
    
    subgraph "External Services"
        STRIPE[Stripe API]
        PAYPAL[PayPal API]
        EMAIL[Email Service]
    end
    
    PUB --> NGINX
    ADV --> NGINX
    ADM --> NGINX
    NGINX --> AUTH
    AUTH --> API
    AUTH --> TRACK
    API --> PG
    API --> REDIS
    API --> S3
    API --> WORKER
    TRACK --> PG
    TRACK --> REDIS
    WORKER --> STRIPE
    WORKER --> PAYPAL
    WORKER --> EMAIL
```

### Technology Stack

**Frontend**
- React 18 with TypeScript
- Ant Design UI component library
- Redux Toolkit for state management
- React Query for API data fetching and caching
- Recharts for data visualization
- Axios for HTTP requests

**Backend**
- Node.js 20 LTS
- Express.js 4.x for API server
- TypeScript for type safety
- JWT for authentication
- Bull for job queue management
- Winston for logging

**Database & Caching**
- PostgreSQL 15 for primary data storage
- Redis 7 for caching and session management
- Sequelize ORM for database interactions

**Infrastructure**
- NGINX as reverse proxy and load balancer
- PM2 for process management
- AWS S3 for file storage (creatives, invoices)

**Payment Integration**
- Stripe SDK for card payments
- PayPal REST API for PayPal transactions

**Tracking Engine**
- Custom Node.js service optimized for high throughput
- Separate database connection pool
- In-memory caching for hot data

## Components and Interfaces

### Frontend Components

#### 1. Authentication Module

**Components:**
- `LoginForm`: Email/password authentication
- `RegisterForm`: User registration with role selection
- `ForgotPassword`: Password reset flow
- `AuthGuard`: Route protection based on role

**State Management:**
- User authentication state (token, user info, role)
- Login history tracking
- Session timeout handling

#### 2. Publisher Dashboard Module

**Components:**
- `DashboardHome`: Metric cards, charts, activity feed
- `OfferGrid`: Filterable offer listing with modal details
- `ReportingTable`: Multi-dimensional data table with export
- `PaymentSettings`: Payout method configuration
- `PaymentHistory`: Transaction history table
- `PostbackManager`: URL configuration and log viewer
- `APIKeyManager`: API key generation and management

**Key Features:**
- Real-time metric updates via WebSocket or polling
- Advanced filtering with URL state persistence
- Lazy loading for large datasets
- Chart interactions with drill-down capabilities

#### 3. Advertiser Dashboard Module

**Components:**
- `AdvertiserDashboard`: Spend metrics and campaign charts
- `OfferWizard`: Multi-step offer creation form
- `OfferManagement`: Offer listing with status controls
- `PublisherApproval`: Publisher application review interface
- `BillingModule`: Deposit interface and transaction history

**Key Features:**
- Step-by-step wizard with validation
- Publisher performance ranking
- Real-time balance updates
- Invoice generation and download

#### 4. Admin Dashboard Module

**Components:**
- `AdminDashboard`: Network KPIs and health metrics
- `UserManagement`: User listing with search and filters
- `FinancialHub`: Payout approval and P&L reports
- `OfferModeration`: Pending offer review queue
- `SystemSettings`: Global configuration interface
- `AuditLog`: System activity log viewer

**Key Features:**
- Bulk actions for user management
- Financial report generation with date ranges
- Offer approval workflow
- Real-time system alerts

### Backend API Structure


#### API Endpoints Organization

```
/api/v1
├── /auth
│   ├── POST /login
│   ├── POST /register
│   ├── POST /logout
│   ├── POST /refresh-token
│   └── GET /me
├── /publisher
│   ├── /dashboard
│   │   ├── GET /metrics
│   │   ├── GET /charts
│   │   └── GET /activity
│   ├── /offers
│   │   ├── GET /
│   │   ├── GET /:id
│   │   ├── POST /:id/request
│   │   └── GET /my-offers
│   ├── /reports
│   │   ├── GET /clicks
│   │   ├── GET /conversions
│   │   └── POST /export
│   ├── /payments
│   │   ├── GET /settings
│   │   ├── PUT /settings
│   │   ├── GET /history
│   │   └── POST /request
│   └── /tools
│       ├── GET /api-keys
│       ├── POST /api-keys
│       ├── GET /postbacks
│       └── PUT /postbacks
├── /advertiser
│   ├── /dashboard
│   │   └── GET /metrics
│   ├── /offers
│   │   ├── GET /
│   │   ├── POST /
│   │   ├── PUT /:id
│   │   └── DELETE /:id
│   ├── /publishers
│   │   ├── GET /:offerId/applications
│   │   └── PUT /:offerId/publishers/:publisherId
│   ├── /reports
│   │   └── GET /performance
│   └── /billing
│       ├── POST /deposit
│       └── GET /transactions
├── /admin
│   ├── /dashboard
│   │   └── GET /kpis
│   ├── /users
│   │   ├── GET /
│   │   ├── GET /:id
│   │   ├── PUT /:id
│   │   └── PUT /:id/balance
│   ├── /offers
│   │   ├── GET /pending
│   │   ├── PUT /:id/approve
│   │   └── PUT /:id/reject
│   ├── /payouts
│   │   ├── GET /pending
│   │   └── PUT /:id/process
│   ├── /reports
│   │   └── GET /profit-loss
│   └── /settings
│       ├── GET /
│       └── PUT /
└── /tracking
    ├── GET /click
    └── POST /conversion
```

#### Middleware Stack

1. **Request Logger**: Log all incoming requests
2. **CORS Handler**: Configure allowed origins
3. **Rate Limiter**: Prevent abuse (100 req/min per IP)
4. **Auth Middleware**: Verify JWT and extract user
5. **Role Guard**: Ensure user has required role
6. **Validation Middleware**: Validate request body/params
7. **Error Handler**: Centralized error response formatting

### Tracking Engine Design


The tracking engine is a critical component designed for high performance and reliability.

**Architecture:**
- Separate Node.js process from main API
- Dedicated database connection pool (50 connections)
- Redis for click fingerprint caching (30-day TTL)
- Asynchronous processing with minimal response time

**Click Tracking Flow:**

```mermaid
sequenceDiagram
    participant User
    participant TrackingEngine
    participant Redis
    participant Database
    participant OfferPage
    
    User->>TrackingEngine: GET /track/click?offer_id=123&pub_id=456&sub1=xyz
    TrackingEngine->>Redis: Cache click fingerprint
    TrackingEngine->>Database: Insert click record (async)
    TrackingEngine->>User: 302 Redirect to offer page
    User->>OfferPage: Visit offer page
```

**Conversion Tracking Flow:**

```mermaid
sequenceDiagram
    participant AdvertiserServer
    participant TrackingEngine
    participant Redis
    participant Database
    participant PostbackQueue
    
    AdvertiserServer->>TrackingEngine: POST /track/conversion {transaction_id, click_id}
    TrackingEngine->>Redis: Check duplicate (transaction_id)
    TrackingEngine->>Database: Find matching click
    TrackingEngine->>Database: Insert conversion record
    TrackingEngine->>PostbackQueue: Queue postback job
    TrackingEngine->>AdvertiserServer: 200 OK
    PostbackQueue->>Publisher: Send postback notification
```

**Performance Optimizations:**
- Click fingerprinting: Hash of (IP + User-Agent + Offer ID + Publisher ID)
- Batch inserts for click records (every 1 second or 1000 records)
- Database indexes on: offer_id, publisher_id, created_at, transaction_id
- Redis caching for hot offer data
- Connection pooling with keep-alive

## Data Models


### Database Schema

#### Users Table
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('publisher', 'advertiser', 'admin')),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'banned')),
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    company_name VARCHAR(255),
    current_balance DECIMAL(12, 2) DEFAULT 0.00,
    pending_balance DECIMAL(12, 2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_status (status)
);
```

#### Offers Table
```sql
CREATE TABLE offers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    advertiser_id UUID NOT NULL REFERENCES users(id),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    offer_type VARCHAR(50) NOT NULL,
    payout_type VARCHAR(20) NOT NULL CHECK (payout_type IN ('cpa', 'cpl', 'cpi', 'cps')),
    payout_amount DECIMAL(10, 2) NOT NULL,
    daily_cap INTEGER,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'paused', 'rejected')),
    allowed_countries TEXT[], -- Array of country codes
    allowed_traffic_sources TEXT[],
    terms_and_conditions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_advertiser (advertiser_id),
    INDEX idx_status (status),
    INDEX idx_payout_type (payout_type)
);
```

#### Offer Creatives Table
```sql
CREATE TABLE offer_creatives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    offer_id UUID NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL CHECK (type IN ('banner', 'landing_page', 'email')),
    name VARCHAR(255),
    url VARCHAR(500),
    dimensions VARCHAR(20), -- e.g., "300x250"
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Publisher Offers Table (Many-to-Many)
```sql
CREATE TABLE publisher_offers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    publisher_id UUID NOT NULL REFERENCES users(id),
    offer_id UUID NOT NULL REFERENCES offers(id),
    status VARCHAR(20) DEFAULT 'requested' CHECK (status IN ('requested', 'approved', 'rejected')),
    tracking_link VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(publisher_id, offer_id),
    INDEX idx_publisher (publisher_id),
    INDEX idx_offer (offer_id),
    INDEX idx_status (status)
);
```

#### Clicks Table
```sql
CREATE TABLE clicks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    offer_id UUID NOT NULL REFERENCES offers(id),
    publisher_id UUID NOT NULL REFERENCES users(id),
    click_fingerprint VARCHAR(64),
    ip_address INET,
    user_agent TEXT,
    referrer VARCHAR(500),
    country VARCHAR(2),
    state VARCHAR(100),
    device_type VARCHAR(20),
    os VARCHAR(50),
    browser VARCHAR(50),
    sub_id_1 VARCHAR(255),
    sub_id_2 VARCHAR(255),
    sub_id_3 VARCHAR(255),
    sub_id_4 VARCHAR(255),
    sub_id_5 VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_offer_publisher (offer_id, publisher_id),
    INDEX idx_fingerprint (click_fingerprint),
    INDEX idx_created_at (created_at),
    INDEX idx_country (country)
);
```

#### Conversions Table
```sql
CREATE TABLE conversions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    click_id UUID NOT NULL REFERENCES clicks(id),
    offer_id UUID NOT NULL REFERENCES offers(id),
    publisher_id UUID NOT NULL REFERENCES users(id),
    advertiser_id UUID NOT NULL REFERENCES users(id),
    transaction_id VARCHAR(255) UNIQUE,
    payout_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'cancelled', 'reversed')),
    ip_address INET,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_click (click_id),
    INDEX idx_offer (offer_id),
    INDEX idx_publisher (publisher_id),
    INDEX idx_advertiser (advertiser_id),
    INDEX idx_transaction (transaction_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);
```

#### Payments Table
```sql
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    type VARCHAR(20) NOT NULL CHECK (type IN ('deposit', 'payout')),
    amount DECIMAL(12, 2) NOT NULL,
    method VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')),
    transaction_reference VARCHAR(255),
    invoice_url VARCHAR(500),
    notes TEXT,
    processed_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_type (type),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);
```

#### Payment Settings Table
```sql
CREATE TABLE payment_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) UNIQUE,
    method VARCHAR(50) NOT NULL,
    paypal_email VARCHAR(255),
    bank_account_name VARCHAR(255),
    bank_account_number VARCHAR(100),
    bank_name VARCHAR(255),
    bank_routing_number VARCHAR(50),
    crypto_wallet_address VARCHAR(255),
    minimum_payout DECIMAL(10, 2) DEFAULT 50.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Postback Settings Table
```sql
CREATE TABLE postback_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    publisher_id UUID NOT NULL REFERENCES users(id) UNIQUE,
    postback_url VARCHAR(500) NOT NULL,
    method VARCHAR(10) DEFAULT 'GET' CHECK (method IN ('GET', 'POST')),
    enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Postback Logs Table
```sql
CREATE TABLE postback_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    publisher_id UUID NOT NULL REFERENCES users(id),
    conversion_id UUID NOT NULL REFERENCES conversions(id),
    url VARCHAR(500) NOT NULL,
    request_params TEXT,
    response_code INTEGER,
    response_body TEXT,
    status VARCHAR(20) CHECK (status IN ('success', 'failed', 'pending')),
    retry_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_publisher (publisher_id),
    INDEX idx_conversion (conversion_id),
    INDEX idx_created_at (created_at)
);
```

#### API Keys Table
```sql
CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    key_hash VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(100),
    last_used_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_key_hash (key_hash)
);
```

#### Login History Table
```sql
CREATE TABLE login_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    ip_address INET,
    user_agent TEXT,
    status VARCHAR(20) CHECK (status IN ('success', 'failed')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_created_at (created_at)
);
```

#### Audit Logs Table
```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    changes JSONB,
    ip_address INET,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_entity (entity_type, entity_id),
    INDEX idx_created_at (created_at)
);
```

#### System Settings Table
```sql
CREATE TABLE system_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(100) UNIQUE NOT NULL,
    value TEXT,
    type VARCHAR(20) CHECK (type IN ('string', 'number', 'boolean', 'json')),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID REFERENCES users(id)
);
```

### Entity Relationships

```mermaid
erDiagram
    USERS ||--o{ OFFERS : creates
    USERS ||--o{ CLICKS : generates
    USERS ||--o{ CONVERSIONS : earns
    USERS ||--o{ PAYMENTS : receives
    USERS ||--o{ API_KEYS : owns
    OFFERS ||--o{ CLICKS : tracks
    OFFERS ||--o{ CONVERSIONS : produces
    OFFERS ||--o{ OFFER_CREATIVES : contains
    OFFERS ||--o{ PUBLISHER_OFFERS : available_to
    USERS ||--o{ PUBLISHER_OFFERS : requests
    CLICKS ||--o| CONVERSIONS : converts_to
    CONVERSIONS ||--o{ POSTBACK_LOGS : triggers
```


## Error Handling

### Error Response Format

All API errors follow a consistent JSON structure:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request parameters",
    "details": [
      {
        "field": "email",
        "message": "Email is required"
      }
    ]
  },
  "timestamp": "2025-10-29T10:30:00Z",
  "requestId": "req_abc123"
}
```

### Error Categories

1. **Authentication Errors (401)**
   - `INVALID_CREDENTIALS`: Wrong email/password
   - `TOKEN_EXPIRED`: JWT token expired
   - `TOKEN_INVALID`: Malformed or invalid token
   - `ACCOUNT_SUSPENDED`: User account is suspended

2. **Authorization Errors (403)**
   - `INSUFFICIENT_PERMISSIONS`: User lacks required role
   - `RESOURCE_FORBIDDEN`: Access to specific resource denied

3. **Validation Errors (400)**
   - `VALIDATION_ERROR`: Request validation failed
   - `INVALID_PARAMETERS`: Invalid query or path parameters
   - `DUPLICATE_ENTRY`: Unique constraint violation

4. **Resource Errors (404)**
   - `RESOURCE_NOT_FOUND`: Requested resource doesn't exist

5. **Business Logic Errors (422)**
   - `INSUFFICIENT_BALANCE`: Not enough funds for operation
   - `DAILY_CAP_REACHED`: Offer conversion cap exceeded
   - `OFFER_NOT_APPROVED`: Publisher not approved for offer
   - `DUPLICATE_CONVERSION`: Transaction ID already processed

6. **Rate Limit Errors (429)**
   - `RATE_LIMIT_EXCEEDED`: Too many requests

7. **Server Errors (500)**
   - `INTERNAL_SERVER_ERROR`: Unexpected server error
   - `DATABASE_ERROR`: Database operation failed
   - `EXTERNAL_SERVICE_ERROR`: Third-party service failure

### Error Handling Strategy

**Frontend:**
- Global error boundary for React components
- Axios interceptor for API error handling
- Toast notifications for user-facing errors
- Retry logic for transient failures
- Fallback UI for critical errors

**Backend:**
- Centralized error handler middleware
- Error logging with Winston (file + console)
- Sentry integration for production error tracking
- Graceful degradation for external service failures
- Database transaction rollback on errors

**Tracking Engine:**
- Silent failure for non-critical errors
- Retry queue for failed postbacks (3 attempts with exponential backoff)
- Dead letter queue for permanently failed events
- Monitoring alerts for error rate thresholds

## Testing Strategy


### Testing Pyramid

```
                    /\
                   /  \
                  / E2E \
                 /--------\
                /          \
               / Integration \
              /--------------\
             /                \
            /   Unit Tests     \
           /____________________\
```

### Unit Testing

**Frontend (Jest + React Testing Library):**
- Component rendering and props
- User interactions (clicks, form submissions)
- State management (Redux actions/reducers)
- Utility functions and helpers
- Custom hooks

**Backend (Jest + Supertest):**
- Service layer business logic
- Utility functions and validators
- Middleware functions
- Database model methods
- API endpoint handlers

**Coverage Target:** 80% code coverage for critical paths

### Integration Testing

**API Integration Tests:**
- Complete request/response cycles
- Database interactions with test database
- Authentication and authorization flows
- Payment gateway integration (sandbox mode)
- Email service integration (test mode)

**Test Database:**
- Separate PostgreSQL instance for testing
- Automated schema migrations before tests
- Data seeding for consistent test state
- Cleanup after each test suite

### End-to-End Testing

**Playwright for E2E:**
- Critical user journeys:
  - Publisher registration → offer request → conversion tracking
  - Advertiser registration → offer creation → approval → campaign monitoring
  - Admin login → user management → payout approval
- Cross-browser testing (Chrome, Firefox, Safari)
- Mobile responsive testing

**Test Environments:**
- Staging environment mirroring production
- Isolated test data
- Mock external services (Stripe, PayPal)

### Performance Testing

**Load Testing (Artillery or k6):**
- Tracking engine: 10,000 clicks/second sustained
- API endpoints: 1,000 requests/second
- Report generation: 100 concurrent users
- Database query performance benchmarks

**Metrics to Monitor:**
- Response time (p50, p95, p99)
- Error rate
- Throughput
- Database connection pool utilization

### Security Testing

**Automated Security Scans:**
- OWASP ZAP for vulnerability scanning
- npm audit for dependency vulnerabilities
- SQL injection testing
- XSS attack simulation
- CSRF token validation

**Manual Security Review:**
- Authentication flow review
- Authorization logic audit
- Sensitive data handling
- API rate limiting effectiveness

### Testing Workflow

1. **Pre-commit:** Run unit tests and linting
2. **Pull Request:** Run full test suite (unit + integration)
3. **Staging Deployment:** Run E2E tests
4. **Production Deployment:** Smoke tests + monitoring

## Security Considerations


### Authentication & Authorization

**JWT Implementation:**
- Access token: 15-minute expiration
- Refresh token: 7-day expiration, stored in httpOnly cookie
- Token payload: user ID, role, issued at, expiration
- Secret rotation: Monthly automated rotation

**Password Security:**
- bcrypt hashing with work factor 12
- Minimum password requirements: 8 characters, 1 uppercase, 1 number
- Password reset tokens: 1-hour expiration
- Account lockout: 5 failed attempts, 15-minute lockout

**Role-Based Access Control (RBAC):**
```typescript
const permissions = {
  publisher: ['read:own_data', 'write:own_profile', 'request:offers'],
  advertiser: ['read:own_campaigns', 'write:offers', 'manage:publishers'],
  admin: ['read:all', 'write:all', 'manage:users', 'manage:system']
};
```

### Data Protection

**Encryption:**
- At-rest: PostgreSQL transparent data encryption (TDE)
- In-transit: TLS 1.3 for all connections
- Sensitive fields: AES-256 encryption for payment details
- API keys: SHA-256 hashing before storage

**Data Sanitization:**
- Input validation using Joi schemas
- SQL injection prevention via parameterized queries (Sequelize ORM)
- XSS prevention: Content Security Policy headers, output encoding
- File upload validation: Type checking, size limits, virus scanning

**PII Handling:**
- Minimal data collection
- Data retention policy: 2 years for inactive accounts
- GDPR compliance: Right to access, right to deletion
- Data export functionality for users

### API Security

**Rate Limiting:**
```javascript
const rateLimits = {
  login: { windowMs: 15 * 60 * 1000, max: 5 },
  api: { windowMs: 60 * 1000, max: 100 },
  tracking: { windowMs: 60 * 1000, max: 10000 }
};
```

**CORS Configuration:**
- Whitelist specific origins
- Credentials allowed for authenticated requests
- Preflight caching for performance

**API Key Security:**
- Generated using crypto.randomBytes(32)
- Prefix for identification (e.g., "pk_live_...")
- Scoped permissions per key
- Automatic expiration and rotation

### CSRF Protection

- CSRF tokens for all state-changing requests
- SameSite cookie attribute set to 'Strict'
- Double-submit cookie pattern for API requests

### Monitoring & Incident Response

**Security Monitoring:**
- Failed login attempt tracking
- Unusual activity detection (e.g., rapid API calls)
- Suspicious conversion patterns (click fraud detection)
- Real-time alerts for security events

**Audit Logging:**
- All admin actions logged
- User balance modifications tracked
- Offer approval/rejection recorded
- Payment transactions logged with full details

**Incident Response Plan:**
1. Detection: Automated alerts + manual monitoring
2. Containment: Automatic account suspension for suspicious activity
3. Investigation: Audit log analysis
4. Recovery: Data restoration from backups
5. Post-mortem: Document and improve security measures

## Deployment Architecture


### Infrastructure Overview

```mermaid
graph TB
    subgraph "CDN Layer"
        CF[CloudFlare CDN]
    end
    
    subgraph "Load Balancer"
        LB[NGINX Load Balancer]
    end
    
    subgraph "Application Servers"
        API1[API Server 1]
        API2[API Server 2]
        TRACK1[Tracking Server 1]
        TRACK2[Tracking Server 2]
    end
    
    subgraph "Worker Servers"
        WORKER1[Worker 1]
        WORKER2[Worker 2]
    end
    
    subgraph "Data Layer"
        PG_PRIMARY[(PostgreSQL Primary)]
        PG_REPLICA[(PostgreSQL Replica)]
        REDIS_CLUSTER[(Redis Cluster)]
    end
    
    subgraph "Storage"
        S3[AWS S3]
    end
    
    CF --> LB
    LB --> API1
    LB --> API2
    LB --> TRACK1
    LB --> TRACK2
    API1 --> PG_PRIMARY
    API2 --> PG_PRIMARY
    API1 --> REDIS_CLUSTER
    API2 --> REDIS_CLUSTER
    TRACK1 --> PG_PRIMARY
    TRACK2 --> PG_PRIMARY
    TRACK1 --> REDIS_CLUSTER
    TRACK2 --> REDIS_CLUSTER
    PG_PRIMARY --> PG_REPLICA
    WORKER1 --> PG_PRIMARY
    WORKER2 --> PG_PRIMARY
    API1 --> S3
    API2 --> S3
```

### Environment Configuration

**Development:**
- Single server setup
- Local PostgreSQL and Redis
- Hot reload enabled
- Debug logging
- Mock payment services

**Staging:**
- Mirrors production architecture
- Separate database instance
- Test payment gateway (sandbox)
- Full logging enabled
- Automated E2E tests on deployment

**Production:**
- Multi-server setup with load balancing
- Database replication (1 primary, 2 replicas)
- Redis cluster (3 nodes)
- CDN for static assets
- Production payment gateways
- Error-level logging only
- Automated backups

### Scaling Strategy

**Horizontal Scaling:**
- API servers: Auto-scale based on CPU (target 70%)
- Tracking servers: Auto-scale based on request rate
- Worker processes: Scale based on queue depth

**Database Scaling:**
- Read replicas for reporting queries
- Connection pooling (min: 20, max: 100 per server)
- Query optimization and indexing
- Partitioning for clicks and conversions tables (monthly partitions)

**Caching Strategy:**
- Redis for session storage
- Offer data cached (5-minute TTL)
- User balance cached (1-minute TTL)
- Report results cached (15-minute TTL)
- CDN caching for static assets (1-day TTL)

### Monitoring & Observability

**Application Monitoring:**
- PM2 for process management and monitoring
- Custom metrics: API response times, error rates, conversion rates
- Health check endpoints: `/health` and `/ready`

**Infrastructure Monitoring:**
- Server metrics: CPU, memory, disk, network
- Database metrics: Connection count, query performance, replication lag
- Redis metrics: Memory usage, hit rate, eviction rate

**Logging:**
- Centralized logging with Winston
- Log aggregation (e.g., ELK stack or CloudWatch)
- Structured JSON logging
- Log levels: error, warn, info, debug

**Alerting:**
- Critical: API error rate > 5%, database down, payment failures
- Warning: High CPU usage, slow queries, low disk space
- Info: Deployment notifications, scheduled job completions

### Backup & Disaster Recovery

**Database Backups:**
- Automated daily full backups
- Point-in-time recovery enabled
- Backup retention: 30 days
- Backup testing: Monthly restore verification

**Disaster Recovery Plan:**
- RTO (Recovery Time Objective): 4 hours
- RPO (Recovery Point Objective): 1 hour
- Failover procedures documented
- Regular DR drills (quarterly)

### CI/CD Pipeline

```mermaid
graph LR
    A[Git Push] --> B[Run Tests]
    B --> C{Tests Pass?}
    C -->|No| D[Notify Developer]
    C -->|Yes| E[Build Docker Image]
    E --> F[Push to Registry]
    F --> G{Branch?}
    G -->|develop| H[Deploy to Staging]
    G -->|main| I[Deploy to Production]
    H --> J[Run E2E Tests]
    J --> K{Tests Pass?}
    K -->|No| L[Rollback]
    K -->|Yes| M[Complete]
    I --> N[Health Check]
    N --> O{Healthy?}
    O -->|No| P[Rollback]
    O -->|Yes| Q[Complete]
```

**Deployment Process:**
1. Code pushed to Git repository
2. Automated tests run (unit + integration)
3. Docker image built and tagged
4. Image pushed to container registry
5. Rolling deployment to servers (zero-downtime)
6. Health checks verify deployment
7. Automatic rollback on failure

### Performance Optimization

**Frontend Optimization:**
- Code splitting and lazy loading
- Image optimization and lazy loading
- Gzip compression
- Browser caching headers
- Service worker for offline capability

**Backend Optimization:**
- Database query optimization
- N+1 query prevention
- Batch processing for bulk operations
- Asynchronous processing for non-critical tasks
- Connection pooling and keep-alive

**Tracking Engine Optimization:**
- Minimal response payload
- Batch database inserts
- In-memory caching for hot data
- Dedicated high-performance servers
- Optimized database indexes

## Third-Party Integrations

### Payment Gateways

**Stripe Integration:**
- Payment intents for deposits
- Payouts API for publisher payments
- Webhook handling for payment events
- Idempotency keys for retry safety

**PayPal Integration:**
- REST API for deposits
- Payouts API for mass payments
- IPN (Instant Payment Notification) handling
- Sandbox testing environment

### Email Service

**SendGrid Integration:**
- Transactional email templates
- Email tracking and analytics
- Bounce and spam complaint handling
- Unsubscribe management

**Email Types:**
- Welcome emails
- Conversion notifications
- Payment confirmations
- Password reset
- System alerts

### File Storage

**AWS S3:**
- Creative assets (banners, images)
- Invoice PDFs
- Export files (CSV, Excel, PDF)
- Backup storage
- Lifecycle policies for old files

### Analytics (Optional)

**Google Analytics:**
- User behavior tracking
- Conversion funnel analysis
- Traffic source analysis

## White-Label Customization

### Customizable Elements

**Branding:**
- Platform name
- Logo (header, favicon, email)
- Color scheme (primary, secondary, accent)
- Custom domain support

**Email Templates:**
- Customizable HTML templates
- Variable substitution
- Multi-language support

**Terms & Policies:**
- Terms of Service
- Privacy Policy
- Cookie Policy
- Acceptable Use Policy

**Configuration Storage:**
- System settings table in database
- Environment variables for sensitive config
- Admin interface for runtime changes
- Version control for template files

This design provides a comprehensive, scalable, and secure foundation for the White-Label CPA Affiliate Network Platform, addressing all requirements while maintaining flexibility for future enhancements.
