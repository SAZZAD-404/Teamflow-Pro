# Database Setup Guide

## Overview

This document describes the database infrastructure and core models implemented for the CPA Affiliate Network Platform.

## Prerequisites

- Node.js 20 LTS or higher
- PostgreSQL 15 or higher
- npm or yarn package manager

## Installation

1. Install dependencies:
```bash
cd backend
npm install
```

2. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` and configure your database connection:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=cpa_network_dev
DB_USER=postgres
DB_PASSWORD=your_password
DB_POOL_MIN=20
DB_POOL_MAX=100
```

## Database Models

### Core Models Implemented

1. **User Model** (`src/models/User.ts`)
   - Supports three roles: publisher, advertiser, admin
   - Tracks account status: active, suspended, banned
   - Manages current_balance and pending_balance
   - Includes login tracking with last_login_at

2. **Offer Model** (`src/models/Offer.ts`)
   - Links to advertiser (User)
   - Supports multiple payout types: CPA, CPL, CPI, CPS
   - Tracks offer status: pending, active, paused, rejected
   - Includes targeting options (countries, traffic sources)
   - Daily cap management

3. **Click Model** (`src/models/Click.ts`)
   - Records all click events with detailed tracking
   - Captures device, OS, browser information
   - Supports 5 levels of Sub IDs for traffic segmentation
   - Includes click fingerprinting for attribution
   - Geo-location tracking (country, state)

4. **Conversion Model** (`src/models/Conversion.ts`)
   - Links clicks to conversions
   - Tracks conversion status: pending, approved, cancelled, reversed
   - Unique transaction_id for duplicate prevention
   - Records payout amounts
   - Links to both publisher and advertiser

## Database Relationships

```
User (Advertiser) 1:N Offer
User (Publisher) 1:N Click
Offer 1:N Click
Click 1:1 Conversion
Offer 1:N Conversion
User (Publisher) 1:N Conversion
User (Advertiser) 1:N Conversion
```

## Migration System

### Running Migrations

The migration system automatically runs when the server starts. You can also run migrations manually:

```bash
# Run all pending migrations
npm run migrate:up

# Rollback the last migration
npm run migrate:down
```

### Migration Files

- `src/migrations/index.ts` - Migration runner implementation
- `src/migrations/001-create-core-tables.ts` - Initial schema creation
- `src/migrations/register.ts` - Migration registration

### Creating New Migrations

1. Create a new migration file in `src/migrations/`:
```typescript
import { QueryInterface, DataTypes } from 'sequelize';
import { Migration } from './index';

export const myMigration: Migration = {
  name: '002-my-migration',
  
  async up(queryInterface: QueryInterface): Promise<void> {
    // Migration logic
  },
  
  async down(queryInterface: QueryInterface): Promise<void> {
    // Rollback logic
  }
};
```

2. Register the migration in `src/migrations/register.ts`:
```typescript
import { myMigration } from './002-my-migration';
migrationRunner.register(myMigration);
```

## Database Indexes

Performance indexes have been created on:

### Users Table
- `email` (unique)
- `role`
- `status`

### Offers Table
- `advertiser_id`
- `status`
- `payout_type`

### Clicks Table
- `(offer_id, publisher_id)` (composite)
- `click_fingerprint`
- `created_at`
- `country`

### Conversions Table
- `click_id`
- `offer_id`
- `publisher_id`
- `advertiser_id`
- `transaction_id` (unique)
- `status`
- `created_at`

## Database Configuration

The database connection is configured in `src/config/database.ts` with:

- Connection pooling (min: 20, max: 100 connections)
- Automatic retry on connection failure
- Query logging in development mode
- Timestamps enabled by default (created_at, updated_at)
- Underscored naming convention (snake_case)

## Starting the Server

The server will automatically:
1. Connect to the database
2. Run pending migrations
3. Start the Express server

```bash
# Development mode with hot reload
npm run dev

# Production mode
npm run build
npm start
```

## Verification

After starting the server, you should see:
```
Database connected successfully
Running migration: 001-create-core-tables
Migration completed: 001-create-core-tables
Migrations completed successfully
Server running on port 5000
```

## Database Schema

The complete schema includes:

- **users**: User accounts with role-based access
- **offers**: Campaign offers created by advertisers
- **clicks**: Click tracking with detailed attribution
- **conversions**: Conversion events with status tracking
- **migrations**: Migration history tracking

## Requirements Satisfied

This implementation satisfies the following requirements:

- **15.1**: Click tracking with timestamp, IP, User Agent, Referrer, Sub IDs (1-5)
- **15.2**: Conversion matching to clicks with 30-day attribution window
- **15.4**: Duplicate conversion detection via transaction_id
- **17.4**: Database indexing on frequently queried fields and connection pooling

## Next Steps

After setting up the database infrastructure:

1. Implement authentication system (Task 3)
2. Create API endpoints for each role
3. Implement tracking engine
4. Add additional models (PaymentSettings, PostbackSettings, etc.)
