# Logging Middleware

Reusable logging package for application monitoring and observability.

## Installation

```bash
npm install
npm run build
```

## Usage

```typescript
import { initLogger, Log } from './dist/index';

// Initialize with base URL and auth token
initLogger('http://4.224.186.213', 'your-bearer-token');

// Log messages
await Log('backend', 'info', 'service', 'Service started successfully');
await Log('backend', 'error', 'db', 'Database connection failed');
```

## API

### initLogger(baseUrl: string, token: string)
Initialize the logger with API endpoint and authentication token.

### Log(stack, level, package, message)
Send log entry to monitoring service.

**Parameters:**
- `stack`: 'backend' | 'frontend'
- `level`: 'debug' | 'info' | 'warn' | 'error' | 'fatal'
- `package`: Component identifier (e.g., 'service', 'db', 'handler')
- `message`: Descriptive log message
