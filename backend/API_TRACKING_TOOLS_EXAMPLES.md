# Tracking Tools API - Usage Examples

This document provides practical examples for using the Tracking Tools API endpoints.

## Authentication

All endpoints require authentication as a Publisher. Use JWT token in the Authorization header:

```bash
Authorization: Bearer <jwt_token>
```

---

## API Key Management

### 1. Create an API Key

**Request:**
```bash
curl -X POST http://localhost:5000/api/v1/publisher/tools/api-keys \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Production API Key"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "apiKey": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Production API Key",
      "key": "pk_live_a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2",
      "createdAt": "2025-10-30T10:00:00.000Z",
      "expiresAt": null
    }
  },
  "message": "API key created successfully. Please save it securely as it will not be shown again."
}
```

**⚠️ Important:** Save the API key immediately! It will never be shown again.

### 2. Create an API Key with Expiration

**Request:**
```bash
curl -X POST http://localhost:5000/api/v1/publisher/tools/api-keys \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Temporary API Key",
    "expiresAt": "2025-12-31T23:59:59Z"
  }'
```

### 3. List All API Keys

**Request:**
```bash
curl -X GET http://localhost:5000/api/v1/publisher/tools/api-keys \
  -H "Authorization: Bearer <jwt_token>"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "apiKeys": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "name": "Production API Key",
        "lastUsedAt": "2025-10-30T15:30:00.000Z",
        "createdAt": "2025-10-30T10:00:00.000Z",
        "expiresAt": null
      },
      {
        "id": "660e8400-e29b-41d4-a716-446655440001",
        "name": "Temporary API Key",
        "lastUsedAt": null,
        "createdAt": "2025-10-30T11:00:00.000Z",
        "expiresAt": "2025-12-31T23:59:59.000Z"
      }
    ]
  }
}
```

### 4. Delete an API Key

**Request:**
```bash
curl -X DELETE http://localhost:5000/api/v1/publisher/tools/api-keys/550e8400-e29b-41d4-a716-446655440000 \
  -H "Authorization: Bearer <jwt_token>"
```

**Response:**
```json
{
  "success": true,
  "message": "API key deleted successfully"
}
```

---

## Using API Keys for Authentication

Once you have an API key, you can use it to authenticate API requests in two ways:

### Method 1: Authorization Header (Recommended)

```bash
curl -X GET http://localhost:5000/api/v1/publisher/offers \
  -H "Authorization: Bearer pk_live_a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2"
```

### Method 2: Query Parameter

```bash
curl -X GET "http://localhost:5000/api/v1/publisher/offers?api_key=pk_live_a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2"
```

---

## Postback Configuration

### 1. Get Current Postback Settings

**Request:**
```bash
curl -X GET http://localhost:5000/api/v1/publisher/tools/postbacks \
  -H "Authorization: Bearer <jwt_token>"
```

**Response (when settings exist):**
```json
{
  "success": true,
  "data": {
    "postbackSettings": {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "postbackUrl": "https://example.com/postback",
      "method": "GET",
      "enabled": true,
      "createdAt": "2025-10-29T10:00:00.000Z",
      "updatedAt": "2025-10-30T10:00:00.000Z"
    }
  }
}
```

**Response (when no settings):**
```json
{
  "success": true,
  "data": {
    "postbackSettings": null
  }
}
```

### 2. Configure Postback URL (GET Method)

**Request:**
```bash
curl -X PUT http://localhost:5000/api/v1/publisher/tools/postbacks \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "postbackUrl": "https://example.com/postback",
    "method": "GET",
    "enabled": true
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "postbackSettings": {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "postbackUrl": "https://example.com/postback",
      "method": "GET",
      "enabled": true,
      "createdAt": "2025-10-30T10:00:00.000Z",
      "updatedAt": "2025-10-30T10:00:00.000Z"
    }
  },
  "message": "Postback settings updated successfully"
}
```

### 3. Configure Postback URL (POST Method)

**Request:**
```bash
curl -X PUT http://localhost:5000/api/v1/publisher/tools/postbacks \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "postbackUrl": "https://example.com/webhook",
    "method": "POST",
    "enabled": true
  }'
```

### 4. Disable Postbacks

**Request:**
```bash
curl -X PUT http://localhost:5000/api/v1/publisher/tools/postbacks \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "postbackUrl": "https://example.com/postback",
    "method": "GET",
    "enabled": false
  }'
```

---

## Postback Logs

### 1. Get Recent Postback Logs

**Request:**
```bash
curl -X GET "http://localhost:5000/api/v1/publisher/tools/postback-logs?page=1&limit=20" \
  -H "Authorization: Bearer <jwt_token>"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "logs": [
      {
        "id": "880e8400-e29b-41d4-a716-446655440003",
        "conversionId": "990e8400-e29b-41d4-a716-446655440004",
        "url": "https://example.com/postback?conversion_id=990e8400-e29b-41d4-a716-446655440004&offer_id=aa0e8400-e29b-41d4-a716-446655440005&transaction_id=TXN123&payout=25.50&sub_id_1=campaign1&sub_id_2=source2",
        "requestParams": "{\"conversionId\":\"990e8400-e29b-41d4-a716-446655440004\",\"offerId\":\"aa0e8400-e29b-41d4-a716-446655440005\",\"transactionId\":\"TXN123\",\"payoutAmount\":25.5,\"subId1\":\"campaign1\",\"subId2\":\"source2\"}",
        "responseCode": 200,
        "responseBody": "OK",
        "status": "success",
        "retryCount": 0,
        "createdAt": "2025-10-30T15:30:00.000Z"
      },
      {
        "id": "bb0e8400-e29b-41d4-a716-446655440006",
        "conversionId": "cc0e8400-e29b-41d4-a716-446655440007",
        "url": "https://example.com/postback?conversion_id=cc0e8400-e29b-41d4-a716-446655440007&offer_id=dd0e8400-e29b-41d4-a716-446655440008&transaction_id=TXN124&payout=30.00",
        "requestParams": "{\"conversionId\":\"cc0e8400-e29b-41d4-a716-446655440007\",\"offerId\":\"dd0e8400-e29b-41d4-a716-446655440008\",\"transactionId\":\"TXN124\",\"payoutAmount\":30}",
        "responseCode": 500,
        "responseBody": "Internal Server Error",
        "status": "failed",
        "retryCount": 3,
        "createdAt": "2025-10-30T14:00:00.000Z"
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

### 2. Get Logs with Pagination

**Request:**
```bash
curl -X GET "http://localhost:5000/api/v1/publisher/tools/postback-logs?page=2&limit=50" \
  -H "Authorization: Bearer <jwt_token>"
```

---

## Postback URL Format

When a conversion occurs, the platform will send a request to your configured postback URL.

### GET Method Example

Your postback URL will receive these query parameters:

```
https://example.com/postback?conversion_id=990e8400-e29b-41d4-a716-446655440004&offer_id=aa0e8400-e29b-41d4-a716-446655440005&transaction_id=TXN123&payout=25.50&sub_id_1=campaign1&sub_id_2=source2&sub_id_3=&sub_id_4=&sub_id_5=
```

**Parameters:**
- `conversion_id`: UUID of the conversion
- `offer_id`: UUID of the offer
- `transaction_id`: Advertiser's transaction ID
- `payout`: Commission amount
- `sub_id_1` to `sub_id_5`: Your tracking parameters (if provided during click)

### POST Method Example

Your postback URL will receive a JSON body:

```json
{
  "conversion_id": "990e8400-e29b-41d4-a716-446655440004",
  "offer_id": "aa0e8400-e29b-41d4-a716-446655440005",
  "transaction_id": "TXN123",
  "payout": 25.50,
  "sub_id_1": "campaign1",
  "sub_id_2": "source2",
  "sub_id_3": null,
  "sub_id_4": null,
  "sub_id_5": null
}
```

### Implementing Your Postback Endpoint

**Example in Node.js/Express:**

```javascript
// GET method
app.get('/postback', (req, res) => {
  const { conversion_id, offer_id, transaction_id, payout, sub_id_1, sub_id_2 } = req.query;
  
  // Process the conversion
  console.log('Conversion received:', {
    conversionId: conversion_id,
    offerId: offer_id,
    transactionId: transaction_id,
    payout: parseFloat(payout),
    campaign: sub_id_1,
    source: sub_id_2
  });
  
  // Respond with 200 OK
  res.status(200).send('OK');
});

// POST method
app.post('/postback', express.json(), (req, res) => {
  const { conversion_id, offer_id, transaction_id, payout, sub_id_1, sub_id_2 } = req.body;
  
  // Process the conversion
  console.log('Conversion received:', {
    conversionId: conversion_id,
    offerId: offer_id,
    transactionId: transaction_id,
    payout,
    campaign: sub_id_1,
    source: sub_id_2
  });
  
  // Respond with 200 OK
  res.status(200).json({ status: 'received' });
});
```

**Example in PHP:**

```php
<?php
// GET method
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $conversion_id = $_GET['conversion_id'];
    $offer_id = $_GET['offer_id'];
    $transaction_id = $_GET['transaction_id'];
    $payout = floatval($_GET['payout']);
    $sub_id_1 = $_GET['sub_id_1'] ?? null;
    $sub_id_2 = $_GET['sub_id_2'] ?? null;
    
    // Process the conversion
    error_log("Conversion received: $conversion_id, Payout: $payout");
    
    // Respond with 200 OK
    http_response_code(200);
    echo 'OK';
}

// POST method
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $conversion_id = $data['conversion_id'];
    $offer_id = $data['offer_id'];
    $transaction_id = $data['transaction_id'];
    $payout = $data['payout'];
    $sub_id_1 = $data['sub_id_1'] ?? null;
    $sub_id_2 = $data['sub_id_2'] ?? null;
    
    // Process the conversion
    error_log("Conversion received: $conversion_id, Payout: $payout");
    
    // Respond with 200 OK
    http_response_code(200);
    echo json_encode(['status' => 'received']);
}
?>
```

---

## Error Responses

### Invalid API Key

```json
{
  "success": false,
  "error": {
    "code": "INVALID_API_KEY",
    "message": "Invalid or expired API key"
  }
}
```

### Missing API Key

```json
{
  "success": false,
  "error": {
    "code": "API_KEY_MISSING",
    "message": "API key is required. Provide it in Authorization header or api_key query parameter"
  }
}
```

### Validation Error

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request parameters",
    "details": [
      {
        "field": "postbackUrl",
        "message": "\"postbackUrl\" must be a valid uri"
      }
    ]
  }
}
```

### Not Found

```json
{
  "success": false,
  "error": {
    "code": "API_KEY_NOT_FOUND",
    "message": "API key not found or does not belong to you"
  }
}
```

---

## Best Practices

### API Key Security
1. **Never commit API keys to version control**
2. **Store keys in environment variables**
3. **Use HTTPS for all API requests**
4. **Rotate keys periodically**
5. **Delete unused keys immediately**
6. **Use different keys for different environments**

### Postback Implementation
1. **Respond with 200 OK quickly** (within 10 seconds)
2. **Implement idempotency** (handle duplicate notifications)
3. **Log all postback data** for debugging
4. **Use HTTPS for postback URLs**
5. **Validate all parameters** before processing
6. **Handle retries gracefully** (same conversion may be sent multiple times)

### Rate Limiting
- API endpoints are rate-limited to 100 requests per minute per IP
- Postback endpoints should handle at least 10 requests per second

---

## Testing

### Test API Key Creation

```bash
# Create a test key
curl -X POST http://localhost:5000/api/v1/publisher/tools/api-keys \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Key"}'

# Use the key to authenticate
curl -X GET http://localhost:5000/api/v1/publisher/offers \
  -H "Authorization: Bearer pk_live_..."
```

### Test Postback Configuration

```bash
# Configure postback
curl -X PUT http://localhost:5000/api/v1/publisher/tools/postbacks \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "postbackUrl": "https://webhook.site/your-unique-url",
    "method": "GET",
    "enabled": true
  }'

# Trigger a test conversion (when available)
# Check webhook.site to see the postback
```

---

## Support

For issues or questions:
1. Check the postback logs for error details
2. Verify your postback endpoint responds with 200 OK
3. Ensure your API key hasn't expired
4. Contact support with the conversion_id or log_id for investigation

---

## Changelog

### Version 1.0.0 (2025-10-30)
- Initial release
- API key management
- Postback configuration
- Postback logging with retry logic
