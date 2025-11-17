# Yafamail Backend API

Modern PHP backend API for Yafamail application.

## Structure

```
backend/
├── api/              # API endpoints
├── config/           # Configuration files
├── controllers/      # Business logic controllers
├── middleware/       # Middleware (CORS, Auth, etc.)
├── models/           # Database models
├── utils/            # Utility classes
├── lib/              # JAR and Python integrations
└── public/           # Public entry point
```

## Setup

1. Install dependencies:
```bash
composer install
```

2. Copy `.env.example` to `.env` and configure:
```bash
cp .env.example .env
```

3. Configure database connections in `.env`

4. Point web server to `public/` directory

## API Structure

All API endpoints are prefixed with `/api/v1/`

### Response Format

**Success:**
```json
{
  "success": true,
  "message": "Success",
  "data": {...},
  "timestamp": "2024-01-01T00:00:00+00:00"
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error message",
  "errors": {...},
  "timestamp": "2024-01-01T00:00:00+00:00"
}
```

## Database

The backend maintains compatibility with the existing PostgreSQL databases:
- `system1` - Main application database
- `ir_clients1` - Client data database

## JAR and Python Integration

JAR files and Python scripts are located in `lib/` directory and will be integrated into the API endpoints as needed.

