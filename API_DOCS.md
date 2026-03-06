# User Activity Tracking API

## Base URL

`http://localhost:3000/api/v1`

## Endpoints

### 1. Ingest Activity Event

**POST** `/activities`

Ingests a specific user activity event directly into the service for processing and storage.

- **Rate Limit**: 50 requests per minute per IP. Wait headers will be sent if limit exceeded.

#### Request Body (application/json)

| Field       | Type                      | Rules                                   |
| ----------- | ------------------------- | --------------------------------------- |
| `userId`    | String (UUIDv4 Formatted) | **Required**. Represents unique user    |
| `eventType` | String                    | **Required**. Description of the event  |
| `timestamp` | String (ISO-8601 Date)    | **Required**. Original created date     |
| `payload`   | Object                    | **Required**. Any valid JSON properties |

**Example Request:**

```json
{
  "userId": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "eventType": "user_login",
  "timestamp": "2023-10-27T10:00:00Z",
  "payload": {
    "ipAddress": "192.168.1.1",
    "device": "desktop",
    "browser": "Chrome"
  }
}
```

#### Responses

**202 Accepted**
Event was successfully received and added to the processing queue.

```json
{
  "status": "Accepted",
  "message": "Event successfully received and queued."
}
```

**400 Bad Request**
Sent when incoming data failed validation schema rules. Details array lists reasons.

```json
{
  "error": "Bad Request",
  "message": "Invalid input payload",
  "details": ["userId must be a valid UUIDv4"]
}
```

**429 Too Many Requests**
Rate Limit was triggered.
_Headers_: `Retry-After: 60`

```json
{
  "error": "Too many requests from this IP, please try again after a minute"
}
```

---

### 2. Service Health

**GET** `/health`

Verifies the service is running and properly connected to the backing RabbitMQ messaging queue. Used by load-balancers and Docker healthchecks.

#### Responses

**200 OK**

```json
{
  "status": "ok",
  "message": "API and RabbitMQ are healthy"
}
```

**503 Service Unavailable**

```json
{
  "status": "error",
  "message": "RabbitMQ connection is down"
}
```
