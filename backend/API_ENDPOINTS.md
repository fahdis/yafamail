# Yafamail Backend API Endpoints

## Base URL
`/api/v1`

## Authentication

All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <token>
```

## Endpoints

### Health Check
- **GET** `/health`
- **Description**: Check API status
- **Auth**: Not required
- **Response**:
```json
{
  "success": true,
  "message": "Yafamail API is running",
  "data": {
    "status": "running",
    "version": "1.0.0"
  }
}
```

### Authentication

#### Login
- **POST** `/auth/login`
- **Description**: Authenticate user and get JWT token
- **Auth**: Not required
- **Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```
- **Response**:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "status": "Activated",
      "master_access": "Disabled",
      "avatar_name": "default.png"
    }
  }
}
```

#### Logout
- **POST** `/auth/logout`
- **Description**: Logout user (client-side token removal)
- **Auth**: Required
- **Response**:
```json
{
  "success": true,
  "message": "Logout successful"
}
```

#### Get Current User
- **GET** `/auth/me`
- **Description**: Get current authenticated user information
- **Auth**: Required
- **Response**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "status": "Activated",
      "master_access": "Disabled",
      "avatar_name": "default.png"
    }
  }
}
```

### Dashboard

#### Get Dashboard Statistics
- **GET** `/dashboard/stats`
- **Description**: Get dashboard statistics and metrics
- **Auth**: Required
- **Response**:
```json
{
  "success": true,
  "data": {
    "servers": 10,
    "ips": 25,
    "affiliate_networks": 5,
    "offers": 50,
    "tests": 100,
    "drops": 200,
    "earnings": "1250.50",
    "clicks": 5000,
    "conversions": 250,
    "sent": 10000,
    "delivered": 9500,
    "bounced": 500
  }
}
```

## Error Responses

All endpoints return errors in the following format:

```json
{
  "success": false,
  "message": "Error message here",
  "errors": {
    "field": ["Error detail"]
  },
  "timestamp": "2024-01-01T00:00:00+00:00"
}
```

### HTTP Status Codes

- `200` - Success
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid or missing token)
- `403` - Forbidden (user doesn't have permission)
- `404` - Not Found (resource doesn't exist)
- `500` - Internal Server Error

## Notes

- All timestamps are in ISO 8601 format
- JWT tokens expire after 24 hours
- Passwords are hashed using PHP's `password_hash()` function
- Database queries use prepared statements to prevent SQL injection

