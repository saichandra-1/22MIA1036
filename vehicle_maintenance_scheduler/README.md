# Vehicle Maintenance Scheduler

Microservice for optimizing vehicle maintenance scheduling using dynamic programming (0/1 Knapsack algorithm).

## Problem Statement

Given a list of vehicles requiring maintenance with impact scores and service durations, and a daily mechanic-hour budget, determine the optimal subset of vehicles to maximize total operational impact within the available budget.

## Algorithm

Uses dynamic programming to solve the 0/1 Knapsack problem:
- **Time Complexity**: O(n × W) where n = number of vehicles, W = capacity
- **Space Complexity**: O(n × W)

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

### GET /api/schedule
Fetches depots and vehicles, then computes optimal schedules for each depot.

**Response:**
```json
{
  "success": true,
  "schedules": [
    {
      "depotID": 1,
      "mechanicHours": 60,
      "selectedTasks": [...],
      "totalDuration": 58,
      "totalImpact": 95
    }
  ]
}
```

## Testing

Use Postman or Insomnia to test the `/api/schedule` endpoint.
