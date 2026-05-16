# Backend Engineering Assignment

This repository contains solutions for a backend engineering evaluation covering logging middleware, vehicle maintenance scheduling, and campus notification systems.

## Project Structure

```
.
├── logging_middleware/          # Reusable logging package
├── vehicle_maintenance_scheduler/  # Vehicle scheduling optimization service
├── notification_app_be/         # Campus notification backend
├── notification_system_design.md  # System design documentation
└── .gitignore
```

## Components

### 1. Logging Middleware
Reusable logging package that sends structured logs to a monitoring service. Supports multiple log levels (debug, info, warn, error, fatal) and package identifiers.

**Tech Stack:** TypeScript, Axios

### 2. Vehicle Maintenance Scheduler
Microservice that optimizes vehicle maintenance scheduling using dynamic programming (0/1 Knapsack). Maximizes operational impact within mechanic-hour constraints.

**Tech Stack:** TypeScript, Express, Dynamic Programming  
**Algorithm:** O(n × W) time complexity

### 3. Notification System
Backend service for campus notifications with priority inbox functionality. Implements max heap for efficient top-N retrieval.

**Tech Stack:** TypeScript, Express, Max Heap  
**Features:** Priority ranking, real-time notifications, caching strategies

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. **Build Logging Middleware** (required by other services):
```bash
cd logging_middleware
npm install
npm run build
cd ..
```

2. **Vehicle Scheduler**:
```bash
cd vehicle_maintenance_scheduler
npm install
cp .env.example .env
# Edit .env with your AUTH_TOKEN
npm run build
npm start
```

3. **Notification Service**:
```bash
cd notification_app_be
npm install
cp .env.example .env
# Edit .env with your AUTH_TOKEN
npm run build
npm start
```

## API Endpoints

### Vehicle Scheduler (Port 3000)
- `GET /api/schedule` - Get optimized maintenance schedules for all depots

### Notification Service (Port 3001)
- `GET /api/notifications/priority?limit=10` - Get top N priority notifications

## Testing

Use Postman or Insomnia to test the endpoints:

1. Set `Authorization: Bearer <your-token>` header
2. Make GET requests to the endpoints above
3. Check response times and data structure

## Design Documentation

See `notification_system_design.md` for comprehensive system design covering:
- REST API design
- Database schema and optimization
- Caching strategies
- Bulk notification architecture
- Priority inbox implementation

## Key Features

✅ Production-grade code structure  
✅ TypeScript for type safety  
✅ Comprehensive logging integration  
✅ Efficient algorithms (DP, Max Heap)  
✅ Error handling and retry logic  
✅ Clean architecture and separation of concerns  
✅ Detailed documentation

## Development

Each service can be developed independently:

```bash
# Watch mode (if configured)
npm run dev

# Build only
npm run build

# Run tests
npm test
```

## License

MIT
