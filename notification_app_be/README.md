# Campus Notification Backend

Backend service for campus notification system with priority inbox functionality.

## Features

- Fetch notifications from external API
- Priority-based notification ranking (Placement > Result > Event)
- Max heap implementation for efficient top-N retrieval
- RESTful API endpoints
- Comprehensive logging integration

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment:
```bash
cp .env.example .env
# Edit .env with your AUTH_TOKEN
```

3. Build and run:
```bash
npm run build
npm start
```

## API Endpoints

### GET /api/notifications/priority
Get top N priority notifications (default: 10)

**Query Parameters:**
- `limit`: Number of notifications to return (default: 10)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "ID": "uuid",
      "Type": "Placement",
      "Message": "Company hiring",
      "Timestamp": "2026-04-22 17:51:18",
      "priority": 299850
    }
  ]
}
```

## Priority Algorithm

Priority = (Weight × 100000) - Recency_in_seconds

Weights:
- Placement: 3
- Result: 2
- Event: 1

## Scripts

- `npm run build` - Compile TypeScript
- `npm start` - Start server
- `npm run priority` - Run priority demo (console output)
