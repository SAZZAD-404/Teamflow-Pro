# Publisher Dashboard Backend Implementation

## Overview

This document describes the implementation of Task 5: "Build Publisher Dashboard backend - Metrics and Performance" for the CPA Affiliate Network Platform.

## Implementation Summary

### Task 5.1: Publisher Metrics Service ✅

**File:** `src/services/publisherMetrics.service.ts`

**Features Implemented:**
- Calculate Total Earning (sum of all approved conversions)
- Calculate Pending Balance (from user.pending_balance)
- Calculate Current Balance (from user.current_balance)
- Calculate Cancelled Earning (sum of cancelled + reversed conversions)
- Calculate Conversion Rate ((conversions / clicks) * 100)
- Generate Quick Stats (clicks, conversions, reversals)

**Key Methods:**
- `getPublisherMetrics(publisherId)` - Returns all metric cards data
- `getQuickStats(publisherId)` - Returns clicks, conversions, and reversals count
- `getPerformanceCharts(publisherId, startDate, endDate)` - Returns chart data
- `getEarningTrend(publisherId, startDate, endDate)` - Returns daily earnings
- `getClicksVsConversions(publisherId, startDate, endDate)` - Returns clicks and conversions by date
- `getTopOffers(publisherId, startDate, endDate)` - Returns top 10 performing offers

**Requirements Satisfied:**
- ✅ Requirement 2.1: Display metric cards
- ✅ Requirement 2.4: Calculate conversion rate

### Task 5.2: Publisher Dashboard API Endpoints ✅

**Files:**
- `src/controllers/publisherDashboard.controller.ts`
- `src/routes/publisherDashboard.routes.ts`
- `src/index.ts` (updated to register routes)

**Endpoints Implemented:**

1. **GET /api/v1/publisher/dashboard/metrics**
   - Returns: Total Earning, Pending Balance, Current Balance, Cancelled Earning, Conversion Rate, Quick Stats
   - Authentication: Required (Publisher role)
   - Response Format:
   ```json
   {
     "success": true,
     "data": {
       "totalEarning": 1250.50,
       "pendingBalance": 300.00,
       "currentBalance": 950.50,
       "cancelledEarning": 50.00,
       "conversionRate": 2.45,
       "quickStats": {
         "clicks": 10000,
         "conversions": 245,
         "reversals": 5
       }
     }
   }
   ```

2. **GET /api/v1/publisher/dashboard/charts**
   - Query Parameters:
     - `period`: 7, 15, 30, or 'custom'
     - `startDate`: ISO date string (required if period is 'custom')
     - `endDate`: ISO date string (required if period is 'custom')
   - Returns: Earning trends, clicks vs conversions, top offers
   - Authentication: Required (Publisher role)
   - Response Format:
   ```json
   {
     "success": true,
     "data": {
       "earningTrend": [
         { "date": "2025-10-23", "value": 125.50 },
         { "date": "2025-10-24", "value": 200.00 }
       ],
       "clicksVsConversions": {
         "clicks": [
           { "date": "2025-10-23", "value": 500 },
           { "date": "2025-10-24", "value": 600 }
         ],
         "conversions": [
           { "date": "2025-10-23", "value": 12 },
           { "date": "2025-10-24", "value": 15 }
         ]
       },
       "topOffers": [
         {
           "offerId": "uuid",
           "offerName": "Premium Offer",
           "conversions": 50,
           "earnings": 500.00
         }
       ],
       "dateRange": {
         "start": "2025-10-23T00:00:00.000Z",
         "end": "2025-10-30T23:59:59.999Z"
       }
     }
   }
   ```

**Requirements Satisfied:**
- ✅ Requirement 2.2: Generate earning trend charts for time periods
- ✅ Requirement 2.5: Real-time data updates (data is fetched directly from database with no caching delay)

### Task 5.3: Activity Feed Service ✅

**Files:**
- `src/services/activityFeed.service.ts`
- `src/controllers/publisherDashboard.controller.ts` (updated)
- `src/routes/publisherDashboard.routes.ts` (updated)

**Features Implemented:**
- Generate recent activity notifications for:
  - New conversions (pending approval)
  - Approved conversions
  - Reversed conversions
  - New offers available
  - Offer updates
- Activity feed limited to last 7 days
- Configurable limit (default: 20, max: 100)

**Endpoint Implemented:**

3. **GET /api/v1/publisher/dashboard/activity**
   - Query Parameters:
     - `limit`: Number of activities to return (default: 20, max: 100)
   - Returns: Array of activity items
   - Authentication: Required (Publisher role)
   - Response Format:
   ```json
   {
     "success": true,
     "data": {
       "activities": [
         {
           "id": "conversion-approved-uuid",
           "type": "conversion_approved",
           "title": "Conversion Approved",
           "description": "Your conversion for \"Premium Offer\" has been approved. You earned $10.00.",
           "timestamp": "2025-10-30T10:30:00.000Z",
           "metadata": {
             "conversionId": "uuid",
             "offerId": "uuid",
             "offerName": "Premium Offer",
             "amount": 10.00
           }
         }
       ],
       "count": 15
     }
   }
   ```

**Activity Types:**
- `new_conversion` - New conversion recorded (pending)
- `conversion_approved` - Conversion approved
- `conversion_reversed` - Conversion reversed
- `new_offer_available` - New offer is now available
- `offer_updated` - Offer details updated
- `payout_processed` - Payout has been processed

**Requirements Satisfied:**
- ✅ Requirement 2.1: Display activity feed on dashboard

## Database Queries

### Performance Optimizations
- All queries use indexed fields (publisher_id, created_at, status)
- Date range filtering to limit result sets
- Aggregation queries use database-level SUM and COUNT
- Top offers query limited to 10 results
- Activity feed limited to last 7 days

### Query Examples

**Total Earning:**
```sql
SELECT SUM(payout_amount) 
FROM conversions 
WHERE publisher_id = ? AND status = 'approved'
```

**Earning Trend:**
```sql
SELECT DATE(created_at) as date, SUM(payout_amount) as value
FROM conversions
WHERE publisher_id = ? AND status = 'approved' 
  AND created_at >= ? AND created_at <= ?
GROUP BY DATE(created_at)
ORDER BY date ASC
```

**Top Offers:**
```sql
SELECT c.offer_id, o.name, COUNT(c.id) as conversions, SUM(c.payout_amount) as earnings
FROM conversions c
INNER JOIN offers o ON c.offer_id = o.id
WHERE c.publisher_id = ? AND c.status = 'approved'
  AND c.created_at >= ? AND c.created_at <= ?
GROUP BY c.offer_id, o.name
ORDER BY earnings DESC
LIMIT 10
```

## Authentication & Authorization

All endpoints require:
1. Valid JWT token in Authorization header
2. User role must be 'publisher'
3. Active account status

Middleware chain:
```
authenticate → requirePublisher → controller
```

## Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message"
  }
}
```

**Error Codes:**
- `UNAUTHORIZED` - Missing or invalid token
- `INSUFFICIENT_PERMISSIONS` - User is not a publisher
- `VALIDATION_ERROR` - Invalid query parameters
- `INTERNAL_SERVER_ERROR` - Server error

## Testing Recommendations

### Unit Tests
- Test metric calculations with mock data
- Test date range parsing and validation
- Test activity feed generation logic
- Test error handling for invalid inputs

### Integration Tests
- Test complete API request/response cycles
- Test with real database queries
- Test authentication and authorization
- Test different time periods (7, 15, 30 days, custom)

### Performance Tests
- Test with large datasets (100k+ conversions)
- Measure query execution times
- Test concurrent requests
- Verify database index usage

## Future Enhancements

1. **Caching Layer**
   - Cache metrics with 1-minute TTL
   - Cache chart data with 5-minute TTL
   - Use Redis for caching

2. **Real-time Updates**
   - WebSocket support for live metrics
   - Push notifications for new conversions
   - Real-time activity feed updates

3. **Advanced Analytics**
   - Conversion funnel analysis
   - Traffic source performance
   - Geographic performance breakdown
   - Device and browser analytics

4. **Export Functionality**
   - Export metrics to CSV/PDF
   - Scheduled reports via email
   - Custom report builder

## Dependencies

- Express.js - Web framework
- Sequelize - ORM for database queries
- PostgreSQL - Database
- JWT - Authentication
- Winston - Logging

## Files Created/Modified

### New Files
- `src/services/publisherMetrics.service.ts`
- `src/services/activityFeed.service.ts`
- `src/controllers/publisherDashboard.controller.ts`
- `src/routes/publisherDashboard.routes.ts`

### Modified Files
- `src/index.ts` - Added publisher dashboard routes

## Verification

To verify the implementation:

1. Start the backend server:
   ```bash
   cd backend
   npm run dev
   ```

2. Test the endpoints using curl or Postman:
   ```bash
   # Get metrics
   curl -H "Authorization: Bearer <token>" \
     http://localhost:5000/api/v1/publisher/dashboard/metrics

   # Get charts (7 days)
   curl -H "Authorization: Bearer <token>" \
     http://localhost:5000/api/v1/publisher/dashboard/charts?period=7

   # Get activity feed
   curl -H "Authorization: Bearer <token>" \
     http://localhost:5000/api/v1/publisher/dashboard/activity?limit=20
   ```

3. Check logs for any errors:
   ```bash
   tail -f backend/logs/combined.log
   ```

## Conclusion

Task 5 has been successfully implemented with all sub-tasks completed:
- ✅ 5.1 Create publisher metrics service
- ✅ 5.2 Implement publisher dashboard API endpoints
- ✅ 5.3 Create activity feed service

All requirements (2.1, 2.2, 2.4, 2.5) have been satisfied. The implementation provides a solid foundation for the Publisher Dashboard with efficient database queries, proper authentication, and comprehensive error handling.

