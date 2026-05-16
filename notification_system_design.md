# Campus Notification System Design

## Stage 1: REST API Design

### Core Actions
1. Fetch all notifications for a user
2. Fetch unread notifications
3. Mark notification(s) as read
4. Create new notification
5. Delete notification

### API Endpoints

#### 1. Get All Notifications
```
GET /api/notifications
Headers:
  Authorization: Bearer <token>
Query Parameters:
  page: number (default: 1)
  limit: number (default: 20)
  type: 'Placement' | 'Event' | 'Result' (optional)

Response (200):
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "uuid",
        "type": "Placement",
        "message": "Company X is hiring",
        "isRead": false,
        "createdAt": "2026-05-16T10:30:00Z"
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

#### 2. Get Unread Notifications
```
GET /api/notifications/unread
Headers:
  Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": {
    "notifications": [...],
    "count": 5
  }
}
```

#### 3. Mark as Read
```
PATCH /api/notifications/:id/read
Headers:
  Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Notification marked as read"
}
```

#### 4. Mark All as Read
```
PATCH /api/notifications/read-all
Headers:
  Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "All notifications marked as read"
}
```

#### 5. Create Notification (Admin)
```
POST /api/notifications
Headers:
  Authorization: Bearer <token>
Body:
{
  "studentIds": ["uuid1", "uuid2"],
  "type": "Placement",
  "message": "New placement opportunity"
}

Response (201):
{
  "success": true,
  "message": "Notifications created",
  "count": 2
}
```

#### 6. Delete Notification
```
DELETE /api/notifications/:id
Headers:
  Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Notification deleted"
}
```

### Real-time Notification Mechanism

**Approach: WebSocket (Socket.io)**

When a student logs in, establish a WebSocket connection:

```javascript
// Client connects
socket.emit('authenticate', { token: 'jwt-token' });

// Server sends real-time notifications
socket.on('notification', (data) => {
  // { id, type, message, createdAt }
});
```

**Alternative: Server-Sent Events (SSE)**
```
GET /api/notifications/stream
Headers:
  Authorization: Bearer <token>

Response: text/event-stream
data: {"id": "uuid", "type": "Placement", "message": "..."}
```

**Recommendation**: WebSocket for bidirectional communication and better mobile support.

---

## Stage 2: Database Design

### Recommended Database: PostgreSQL

**Rationale:**
1. **ACID Compliance**: Ensures data consistency for critical notifications
2. **Indexing**: Excellent support for composite indexes on studentID + isRead + createdAt
3. **JSON Support**: Can store metadata flexibly
4. **Mature Ecosystem**: Battle-tested for high-volume applications
5. **Full-text Search**: Built-in support for searching notification content

### Database Schema

```sql
-- Students table
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  roll_no VARCHAR(50) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notification types enum
CREATE TYPE notification_type AS ENUM ('Placement', 'Event', 'Result');

-- Notifications table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  type notification_type NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  read_at TIMESTAMP NULL
);

-- Indexes for performance
CREATE INDEX idx_notifications_student_unread 
  ON notifications(student_id, is_read, created_at DESC);

CREATE INDEX idx_notifications_type_created 
  ON notifications(type, created_at DESC);

CREATE INDEX idx_notifications_created 
  ON notifications(created_at DESC);
```

### Scaling Problems & Solutions

#### Problem 1: Large Table Size (5M+ rows)
**Solution: Partitioning**
```sql
-- Partition by created_at (monthly)
CREATE TABLE notifications (
  -- columns
) PARTITION BY RANGE (created_at);

CREATE TABLE notifications_2026_05 PARTITION OF notifications
  FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');
```

#### Problem 2: Slow Unread Queries
**Solution: Materialized View**
```sql
CREATE MATERIALIZED VIEW unread_counts AS
SELECT student_id, COUNT(*) as unread_count
FROM notifications
WHERE is_read = FALSE
GROUP BY student_id;

CREATE UNIQUE INDEX ON unread_counts(student_id);
REFRESH MATERIALIZED VIEW CONCURRENTLY unread_counts;
```

#### Problem 3: Hot Partition (Recent Data)
**Solution: Read Replicas + Caching**
- Use read replicas for SELECT queries
- Cache frequently accessed data in Redis

### SQL Queries Based on API Design

#### Get All Notifications (Paginated)
```sql
SELECT id, type, message, is_read, created_at
FROM notifications
WHERE student_id = $1
ORDER BY created_at DESC
LIMIT $2 OFFSET $3;
```

#### Get Unread Notifications
```sql
SELECT id, type, message, created_at
FROM notifications
WHERE student_id = $1 AND is_read = FALSE
ORDER BY created_at DESC;
```

#### Mark as Read
```sql
UPDATE notifications
SET is_read = TRUE, read_at = CURRENT_TIMESTAMP
WHERE id = $1 AND student_id = $2;
```

#### Mark All as Read
```sql
UPDATE notifications
SET is_read = TRUE, read_at = CURRENT_TIMESTAMP
WHERE student_id = $1 AND is_read = FALSE;
```

#### Create Notification (Bulk Insert)
```sql
INSERT INTO notifications (student_id, type, message)
SELECT unnest($1::UUID[]), $2::notification_type, $3;
```

---

## Stage 3: Query Optimization

### Original Query Analysis
```sql
SELECT * FROM notifications
WHERE studentID = 1042 AND isRead = false
ORDER BY createdAt DESC;
```

**Is this query accurate?**
Yes, functionally correct for fetching unread notifications.

**Why is it slow?**
1. **SELECT ***: Fetches all columns including potentially large message text
2. **Missing Index**: No composite index on (studentID, isRead, createdAt)
3. **Boolean Filter**: Low selectivity if most notifications are unread
4. **No LIMIT**: Returns all unread notifications without pagination

**Optimized Query:**
```sql
SELECT id, type, message, created_at
FROM notifications
WHERE student_id = 1042 AND is_read = FALSE
ORDER BY created_at DESC
LIMIT 50;
```

**Required Index:**
```sql
CREATE INDEX idx_student_unread_created 
  ON notifications(student_id, is_read, created_at DESC);
```

**Computation Cost:**
- **Before**: O(n) table scan + sort → ~5M rows scanned
- **After**: O(log n) index seek + sequential read → ~50 rows scanned
- **Improvement**: ~100,000x faster for typical workload

### Index on Every Column?

**No, this is ineffective and harmful.**

**Why:**
1. **Write Overhead**: Each INSERT/UPDATE must update all indexes (5-10x slower writes)
2. **Storage Cost**: Indexes consume disk space (often 50-100% of table size per index)
3. **Index Bloat**: Unused indexes still need maintenance during VACUUM
4. **Query Planner Confusion**: Too many indexes can lead to suboptimal execution plans

**Best Practice:**
- Index columns used in WHERE, JOIN, ORDER BY clauses
- Create composite indexes for common query patterns
- Monitor index usage with `pg_stat_user_indexes`
- Drop unused indexes

### Query: Placement Notifications in Last 7 Days
```sql
SELECT s.id, s.name, s.email, n.message, n.created_at
FROM students s
JOIN notifications n ON s.id = n.student_id
WHERE n.type = 'Placement'
  AND n.created_at >= CURRENT_TIMESTAMP - INTERVAL '7 days'
ORDER BY n.created_at DESC;
```

**Optimized with Index:**
```sql
CREATE INDEX idx_notifications_type_created 
  ON notifications(type, created_at DESC) 
  WHERE type = 'Placement';
```

---

## Stage 4: Performance Optimization with Caching

### Problem
Fetching notifications on every page load causes:
1. High database load (5,000,000 rows × 50,000 students)
2. Slow response times (200-500ms per query)
3. Poor user experience during peak hours

### Solution 1: Redis Caching

**Strategy: Cache unread notifications per student**

```javascript
// Pseudocode
async function getUnreadNotifications(studentId) {
  const cacheKey = `unread:${studentId}`;
  
  // Check cache first
  let notifications = await redis.get(cacheKey);
  if (notifications) {
    return JSON.parse(notifications);
  }
  
  // Cache miss - fetch from DB
  notifications = await db.query(
    'SELECT * FROM notifications WHERE student_id = $1 AND is_read = FALSE',
    [studentId]
  );
  
  // Store in cache (TTL: 5 minutes)
  await redis.setex(cacheKey, 300, JSON.stringify(notifications));
  
  return notifications;
}
```

**Cache Invalidation:**
- When notification is marked as read: `redis.del(cacheKey)`
- When new notification arrives: `redis.del(cacheKey)`

**Tradeoffs:**
- ✅ 10-100x faster reads (1-5ms vs 100-500ms)
- ✅ Reduces DB load by 80-90%
- ❌ Stale data risk (mitigated by short TTL)
- ❌ Additional infrastructure (Redis)
- ❌ Cache invalidation complexity

### Solution 2: Database Connection Pooling

**Strategy: Reuse database connections**

```javascript
const pool = new Pool({
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

**Tradeoffs:**
- ✅ Reduces connection overhead (50-100ms saved per request)
- ✅ Better resource utilization
- ❌ Requires tuning based on load
- ❌ Doesn't solve query performance issues

### Solution 3: Materialized View for Unread Counts

**Strategy: Pre-compute unread counts**

```sql
CREATE MATERIALIZED VIEW unread_summary AS
SELECT student_id, 
       COUNT(*) as total_unread,
       MAX(created_at) as latest_notification
FROM notifications
WHERE is_read = FALSE
GROUP BY student_id;

-- Refresh every 5 minutes via cron job
REFRESH MATERIALIZED VIEW CONCURRENTLY unread_summary;
```

**Tradeoffs:**
- ✅ Instant count queries
- ✅ Reduces load on main table
- ❌ Data can be up to 5 minutes stale
- ❌ Refresh operation is expensive

### Solution 4: Pagination + Lazy Loading

**Strategy: Load notifications incrementally**

```javascript
// Load only 20 notifications initially
GET /api/notifications?page=1&limit=20

// Load more on scroll
GET /api/notifications?page=2&limit=20
```

**Tradeoffs:**
- ✅ Faster initial page load
- ✅ Reduces data transfer
- ✅ Better mobile experience
- ❌ Requires frontend implementation
- ❌ Multiple round trips

### Recommended Approach

**Hybrid Strategy:**
1. **Redis caching** for unread notifications (5-minute TTL)
2. **Pagination** for all notifications list
3. **Composite indexes** for fast queries
4. **Connection pooling** for efficient DB usage

**Expected Performance:**
- Unread notifications: 1-5ms (cached) vs 100-500ms (uncached)
- All notifications: 10-50ms with pagination
- 90% cache hit rate during normal operation
- DB load reduced by 85%

---

## Stage 5: Bulk Notification System

### Problems with Current Implementation

```javascript
function notify_all(student_ids: array, message: string) :
  for student_id in student_ids:
    send_email(student_id, message)
    save_to_db(student_id, message)
    push_to_app(student_id, message)
```

**Critical Issues:**

1. **Sequential Processing**: 50,000 students × 500ms = 7 hours to complete
2. **No Fault Tolerance**: Failure at student 5,000 means 45,000 never notified
3. **No Retry Mechanism**: 200 failed emails are permanently lost
4. **Blocking Operation**: Server is locked during entire process
5. **Tight Coupling**: Email failure blocks DB save and push notification
6. **No Progress Tracking**: Cannot monitor completion status

### Should DB Save and Email Happen Together?

**No, they should be decoupled.**

**Rationale:**
1. **Different Reliability Requirements**: DB save must succeed; email is best-effort
2. **Different Latencies**: DB save (10ms) vs Email (200-500ms)
3. **Independent Failure Modes**: Email service down shouldn't block notifications
4. **Retry Logic**: Emails may need multiple attempts; DB saves should be idempotent

### Redesigned Architecture

**Approach: Message Queue + Worker Pattern**

```javascript
// API Handler (Non-blocking)
async function notify_all(student_ids: array, message: string, type: string) {
  // Create job
  const jobId = uuid();
  await db.query(
    'INSERT INTO notification_jobs (id, total_students, status) VALUES ($1, $2, $3)',
    [jobId, student_ids.length, 'pending']
  );
  
  // Enqueue tasks
  for (const studentId of student_ids) {
    await queue.publish('notifications', {
      jobId,
      studentId,
      message,
      type,
      timestamp: Date.now()
    });
  }
  
  return { jobId, status: 'queued', total: student_ids.length };
}

// Worker 1: Database Persistence (High Priority)
queue.subscribe('notifications', async (task) => {
  try {
    await db.query(
      'INSERT INTO notifications (student_id, type, message) VALUES ($1, $2, $3)',
      [task.studentId, task.type, task.message]
    );
    
    // Enqueue email task
    await queue.publish('emails', task);
    
    // Enqueue push notification
    await queue.publish('push', task);
    
    await updateJobProgress(task.jobId, 'db_saved');
  } catch (error) {
    await queue.retry(task, { maxRetries: 3, delay: 1000 });
    Log('backend', 'error', 'service', `DB save failed: ${error.message}`);
  }
});

// Worker 2: Email Delivery (Low Priority, Async)
queue.subscribe('emails', async (task) => {
  try {
    await send_email(task.studentId, task.message);
    await updateJobProgress(task.jobId, 'email_sent');
  } catch (error) {
    // Retry with exponential backoff
    await queue.retry(task, { 
      maxRetries: 5, 
      delay: Math.pow(2, task.retryCount) * 1000 
    });
    
    // After max retries, log to dead letter queue
    if (task.retryCount >= 5) {
      await queue.publish('dead_letter', task);
      Log('backend', 'error', 'service', `Email failed after retries: ${task.studentId}`);
    }
  }
});

// Worker 3: Push Notifications (Medium Priority)
queue.subscribe('push', async (task) => {
  try {
    await push_to_app(task.studentId, task.message);
    await updateJobProgress(task.jobId, 'push_sent');
  } catch (error) {
    await queue.retry(task, { maxRetries: 3, delay: 500 });
  }
});

// Progress Tracking
async function updateJobProgress(jobId: string, stage: string) {
  await db.query(
    'UPDATE notification_jobs SET completed = completed + 1, last_stage = $2 WHERE id = $1',
    [jobId, stage]
  );
}
```

### Key Improvements

1. **Parallel Processing**: 50,000 notifications in ~30 seconds (with 100 workers)
2. **Fault Tolerance**: Failed tasks are retried automatically
3. **Decoupled Operations**: Email failure doesn't affect DB save or push
4. **Progress Tracking**: Monitor completion in real-time
5. **Dead Letter Queue**: Failed tasks are logged for manual review
6. **Scalability**: Add more workers to handle increased load

### Technology Choices

**Message Queue Options:**
- **RabbitMQ**: Mature, reliable, good for complex routing
- **Redis (Bull)**: Simple, fast, good for Node.js
- **AWS SQS**: Managed, scalable, pay-per-use

**Recommended: Redis + Bull**
- Native Node.js support
- Built-in retry and backoff
- Web UI for monitoring
- Minimal infrastructure

### Performance Comparison

| Metric | Original | Optimized |
|--------|----------|-----------|
| Total Time | 7 hours | 30 seconds |
| Throughput | 2 notifications/sec | 1,600 notifications/sec |
| Fault Tolerance | None | Automatic retry |
| Monitoring | None | Real-time progress |
| Email Failures | Lost | Retried 5 times |

---

## Stage 6: Priority Inbox Implementation

### Algorithm: Max Heap (Priority Queue)

**Priority Calculation:**
```
priority = weight × 100000 - recency_in_seconds

Weights:
- Placement: 3
- Result: 2
- Event: 1
```

This ensures:
1. Placement notifications always rank higher than Result/Event
2. Within same type, newer notifications rank higher
3. Efficient O(log n) insertion and O(1) top-n retrieval

### Implementation

See `notification_app_be/src/heap.ts` for full implementation.

**Key Operations:**
- **Insert**: O(log n) - Add new notification and maintain heap property
- **Get Top N**: O(n log n) - Extract top n notifications
- **Update**: O(log n) - When notification is read, remove from heap

### Maintaining Top 10 Efficiently

**Strategy: Incremental Updates**

```typescript
class PriorityInbox {
  private heap: MaxHeap<Notification>;
  private cache: Notification[];
  private lastUpdate: number;
  
  async getTop10(): Promise<Notification[]> {
    // Return cached if updated within last 30 seconds
    if (Date.now() - this.lastUpdate < 30000) {
      return this.cache;
    }
    
    // Fetch new notifications since last update
    const newNotifications = await fetchNotificationsSince(this.lastUpdate);
    
    // Insert into heap
    for (const notif of newNotifications) {
      this.heap.insert(notif);
    }
    
    // Extract top 10
    this.cache = this.heap.extractTopN(10);
    this.lastUpdate = Date.now();
    
    return this.cache;
  }
}
```

**Tradeoffs:**
- ✅ O(log n) insertion for new notifications
- ✅ Cached results for 30 seconds
- ✅ Incremental updates avoid full recomputation
- ❌ Requires in-memory heap (manageable for single user)
- ❌ Cache invalidation on read/delete operations

**Alternative: Database Query with Computed Priority**

```sql
SELECT *,
  CASE type
    WHEN 'Placement' THEN 300000
    WHEN 'Result' THEN 200000
    WHEN 'Event' THEN 100000
  END - EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - created_at)) as priority
FROM notifications
WHERE student_id = $1 AND is_read = FALSE
ORDER BY priority DESC
LIMIT 10;
```

**Tradeoffs:**
- ✅ No in-memory state
- ✅ Always up-to-date
- ❌ Database query on every request (10-50ms)
- ❌ Requires index on (student_id, is_read, type, created_at)

**Recommendation**: Use database query for simplicity unless sub-10ms latency is required.
