# System Design Interview Guide

## System Design Interview Process

### Typical Structure (45-60 minutes)
1. **Clarify Requirements** (5-10 minutes)
2. **Estimate Scale** (5 minutes)
3. **High-Level Design** (15-20 minutes)
4. **Detailed Design** (15-20 minutes)
5. **Scale & Optimize** (5-10 minutes)

---

## Common System Design Problems for Full-Stack Engineers

### Problem 1: Design a URL Shortening Service (Like bit.ly)

#### Step 1: Clarify Requirements
**Functional Requirements:**
- Shorten long URLs to shorter aliases
- Redirect short URLs to original URLs
- Custom aliases (optional)
- Analytics (click count, geographical data)
- URL expiration

**Non-Functional Requirements:**
- 100:1 read/write ratio
- 100M URLs shortened per month
- < 100ms latency for redirects
- 99.9% availability

#### Step 2: Estimate Scale
```
Daily active users: 100M
URLs shortened per month: 100M
URLs shortened per day: 100M/30 = ~3.3M
URLs shortened per second: 3.3M/86400 = ~38/sec

Redirects per day: 3.3M * 100 = 330M
Redirects per second: 330M/86400 = ~3800/sec

Storage estimate:
- Average URL length: 500 chars
- Metadata: 500 chars
- Total per URL: 1KB
- 5 years storage: 100M * 12 * 5 = 6B URLs
- Storage needed: 6B * 1KB = 6TB
```

#### Step 3: High-Level Design
```
[Client] -> [Load Balancer] -> [Web Servers] -> [Application Servers]
                                                      |
[Cache (Redis)] <- [Database (NoSQL)] <- [Analytics DB]
```

#### Step 4: Detailed Design

**URL Encoding Strategy:**
```javascript
// Base62 encoding (a-z, A-Z, 0-9)
function encodeBase62(num) {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    while (num > 0) {
        result = chars[num % 62] + result;
        num = Math.floor(num / 62);
    }
    return result;
}

// Counter-based approach
let counter = 0;
function generateShortUrl() {
    const shortCode = encodeBase62(++counter);
    return `https://short.ly/${shortCode}`;
}
```

**Database Schema:**
```sql
-- URL Mappings
CREATE TABLE urls (
    id BIGINT PRIMARY KEY,
    short_code VARCHAR(7) UNIQUE NOT NULL,
    original_url TEXT NOT NULL,
    user_id BIGINT,
    created_at TIMESTAMP,
    expires_at TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);

-- Analytics
CREATE TABLE clicks (
    id BIGINT PRIMARY KEY,
    short_code VARCHAR(7),
    ip_address VARCHAR(45),
    user_agent TEXT,
    referer TEXT,
    country VARCHAR(2),
    clicked_at TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_urls_short_code ON urls(short_code);
CREATE INDEX idx_clicks_short_code ON clicks(short_code);
CREATE INDEX idx_clicks_clicked_at ON clicks(clicked_at);
```

**API Design:**
```typescript
// POST /api/shorten
interface ShortenRequest {
    url: string;
    customAlias?: string;
    expiresAt?: string;
}

interface ShortenResponse {
    shortUrl: string;
    originalUrl: string;
    expiresAt?: string;
}

// GET /{shortCode}
// Redirects to original URL and logs analytics
```

**Caching Strategy:**
- Cache popular URLs in Redis
- Cache hit ratio: ~80%
- TTL: 24 hours
- LRU eviction policy

#### Step 5: Scale & Optimize

**Horizontal Scaling:**
- Load balancers for web servers
- Database sharding by short_code hash
- Read replicas for analytics queries

**Performance Optimizations:**
- CDN for static assets
- Database connection pooling
- Async analytics logging
- Bloom filter for non-existent URLs

**Monitoring:**
- Response time metrics
- Error rate monitoring
- Cache hit ratio
- Database performance

---

### Problem 2: Design a Chat Application

#### Requirements Clarification
**Functional Requirements:**
- Send/receive messages in real-time
- Group chats and direct messages
- Online presence indicators
- Message history
- File sharing
- Push notifications

**Non-Functional Requirements:**
- Support 1M concurrent users
- < 1 second message delivery
- 99.9% uptime
- End-to-end encryption

#### High-Level Architecture
```
[Mobile/Web Clients] -> [Load Balancer] -> [API Gateway]
                                              |
[WebSocket Servers] -> [Message Queue] -> [Notification Service]
        |                     |
[Presence Service] -> [Message DB] -> [File Storage]
```

#### Detailed Design

**WebSocket Connection Management:**
```javascript
// Connection manager
class ConnectionManager {
    private connections = new Map<string, WebSocket>();
    
    addConnection(userId: string, ws: WebSocket) {
        this.connections.set(userId, ws);
        this.updatePresence(userId, 'online');
    }
    
    removeConnection(userId: string) {
        this.connections.delete(userId);
        this.updatePresence(userId, 'offline');
    }
    
    sendToUser(userId: string, message: any) {
        const ws = this.connections.get(userId);
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(message));
        }
    }
}
```

**Message Flow:**
1. User sends message via WebSocket
2. Server validates and stores in database
3. Message queued for delivery
4. Notification sent to offline users
5. Message delivered to online recipients

**Database Schema:**
```sql
-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY,
    username VARCHAR(50) UNIQUE,
    email VARCHAR(255),
    last_seen TIMESTAMP
);

-- Conversations
CREATE TABLE conversations (
    id UUID PRIMARY KEY,
    type VARCHAR(20), -- 'direct' or 'group'
    name VARCHAR(100),
    created_at TIMESTAMP
);

-- Messages
CREATE TABLE messages (
    id UUID PRIMARY KEY,
    conversation_id UUID REFERENCES conversations(id),
    sender_id UUID REFERENCES users(id),
    content TEXT,
    message_type VARCHAR(20), -- 'text', 'image', 'file'
    created_at TIMESTAMP
);

-- Participants
CREATE TABLE conversation_participants (
    conversation_id UUID REFERENCES conversations(id),
    user_id UUID REFERENCES users(id),
    joined_at TIMESTAMP,
    PRIMARY KEY (conversation_id, user_id)
);
```

---

### Problem 3: Design a Social Media Feed

#### Requirements
- Users can post updates (text, images, videos)
- Follow other users
- News feed with posts from followed users
- Like and comment on posts
- Real-time notifications

#### Architecture
```
[Client Apps] -> [CDN] -> [Load Balancer] -> [API Servers]
                                               |
[Feed Generation Service] -> [Cache Layer] -> [Database]
        |                         |
[Notification Service] -> [Message Queue] -> [File Storage]
```

#### Feed Generation Strategies

**1. Pull Model (Fan-out on Read):**
```javascript
async function generateFeed(userId, limit = 20) {
    // Get users that current user follows
    const following = await getFollowing(userId);
    
    // Get recent posts from followed users
    const posts = await getPosts({
        userIds: following,
        limit,
        orderBy: 'created_at DESC'
    });
    
    return posts;
}
```

**2. Push Model (Fan-out on Write):**
```javascript
async function createPost(userId, content) {
    // Save post to database
    const post = await savePost(userId, content);
    
    // Get followers
    const followers = await getFollowers(userId);
    
    // Add post to each follower's feed
    await Promise.all(
        followers.map(followerId => 
            addToFeed(followerId, post.id)
        )
    );
    
    return post;
}
```

**3. Hybrid Model:**
- Push for users with < 1M followers
- Pull for celebrity users with > 1M followers
- Cache popular content

---

### Problem 4: Design a File Storage Service

#### Requirements
- Upload/download files
- File versioning
- Sharing and permissions
- Sync across devices
- Deduplication

#### Architecture
```
[Client Apps] -> [API Gateway] -> [Auth Service]
                     |               |
[Upload Service] -> [Metadata DB] -> [File Storage]
       |                              |
[Processing Queue] -> [Virus Scanner] -> [CDN]
```

#### Implementation Details

**Upload Strategy:**
```javascript
// Chunked upload for large files
class ChunkedUpload {
    async uploadFile(file, chunkSize = 1024 * 1024) {
        const chunks = this.splitFile(file, chunkSize);
        const uploadId = await this.initUpload(file.name);
        
        const uploadPromises = chunks.map((chunk, index) =>
            this.uploadChunk(uploadId, index, chunk)
        );
        
        await Promise.all(uploadPromises);
        return await this.completeUpload(uploadId);
    }
    
    async uploadChunk(uploadId, chunkIndex, chunk) {
        const formData = new FormData();
        formData.append('uploadId', uploadId);
        formData.append('chunkIndex', chunkIndex);
        formData.append('chunk', chunk);
        
        return fetch('/api/upload/chunk', {
            method: 'POST',
            body: formData
        });
    }
}
```

**Deduplication:**
```javascript
// Content-based deduplication
function calculateHash(fileContent) {
    return crypto.createHash('sha256')
        .update(fileContent)
        .digest('hex');
}

async function uploadWithDeduplication(file) {
    const hash = calculateHash(file);
    
    // Check if file already exists
    const existing = await findFileByHash(hash);
    if (existing) {
        return createFileReference(existing.id);
    }
    
    // Upload new file
    return uploadNewFile(file, hash);
}
```

---

## Key System Design Principles

### 1. Scalability Patterns

**Horizontal Scaling:**
- Load balancers
- Database sharding
- Microservices
- Auto-scaling groups

**Vertical Scaling:**
- Increase server resources
- Optimize database queries
- Better caching strategies

### 2. Reliability & Availability

**Redundancy:**
- Multiple server instances
- Database replication
- Cross-region deployment

**Fault Tolerance:**
- Circuit breakers
- Graceful degradation
- Retry mechanisms

### 3. Performance Optimization

**Caching Strategies:**
```javascript
// Multi-level caching
class CacheManager {
    constructor() {
        this.l1Cache = new Map(); // In-memory
        this.l2Cache = new Redis(); // Distributed
    }
    
    async get(key) {
        // Try L1 cache first
        let value = this.l1Cache.get(key);
        if (value) return value;
        
        // Try L2 cache
        value = await this.l2Cache.get(key);
        if (value) {
            this.l1Cache.set(key, value);
            return value;
        }
        
        return null;
    }
}
```

**Database Optimization:**
- Proper indexing
- Query optimization
- Connection pooling
- Read replicas

### 4. Security Considerations

**Authentication & Authorization:**
- JWT tokens
- OAuth 2.0
- Role-based access control
- API rate limiting

**Data Protection:**
- HTTPS everywhere
- Data encryption
- Input validation
- SQL injection prevention

---

## Common Questions & How to Answer

### "How would you handle 10x traffic growth?"

1. **Identify bottlenecks** - Database, API servers, network
2. **Scale horizontally** - Add more servers, load balancers
3. **Optimize database** - Sharding, read replicas, caching
4. **Use CDN** - Static content delivery
5. **Monitor & measure** - Set up metrics and alerts

### "How do you ensure data consistency?"

1. **ACID transactions** for critical operations
2. **Eventual consistency** for non-critical data
3. **Two-phase commit** for distributed transactions
4. **Idempotent operations** to handle retries
5. **Conflict resolution** strategies

### "How do you handle failures?"

1. **Circuit breaker pattern** - Prevent cascade failures
2. **Retry with backoff** - Handle transient failures
3. **Dead letter queues** - Handle failed messages
4. **Health checks** - Monitor service health
5. **Graceful degradation** - Reduce functionality, not availability

---

## System Design Checklist

### Before You Start
- [ ] Clarify functional requirements
- [ ] Identify non-functional requirements
- [ ] Estimate scale (users, data, requests)
- [ ] Define success metrics

### During Design
- [ ] Start with high-level architecture
- [ ] Design database schema
- [ ] Define API contracts
- [ ] Consider caching strategy
- [ ] Plan for monitoring

### Optimization Phase
- [ ] Identify bottlenecks
- [ ] Plan scaling strategy
- [ ] Consider trade-offs
- [ ] Security considerations
- [ ] Disaster recovery

### Final Review
- [ ] Walk through user scenarios
- [ ] Validate against requirements
- [ ] Discuss alternatives
- [ ] Address interviewer questions

Remember: **There's no perfect solution** - focus on trade-offs, think out loud, and be prepared to iterate on your design based on feedback!