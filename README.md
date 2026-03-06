# Event-Driven User Activity Service

An event-driven microservice system for tracking user activities. Built with Node.js, Express, RabbitMQ, and MongoDB.

## Features

- **API Gateway**: REST API for ingesting user activity events, including input validation and rate-limiting.
- **Message Queue**: Uses RabbitMQ (durable queues) to decouple the API from the backend processing, ensuring high availability and fault tolerance.
- **Consumer Service**: A background worker that consumes messages from RabbitMQ and stores them into MongoDB. Implements proper ACK/NACK mechanics.
- **Rate Limiting**: Protects the API endpoint from abuse by limiting each IP to 50 requests per minute.
- **Dockerized**: Fully orchestrated using Docker Compose for a consistent dev/deployment environment.

## Prerequisites

- Docker and Docker Compose installed.
- (Optional) Node.js (v18+) for local development without Docker.

## Project Setup & Running

1. **Clone the repository** (if you haven't already).
2. **Environment Variables**: The project includes a `.env.example` file. All environment variables have sane defaults located in the `docker-compose.yml`. You can copy `.env.example` to `.env` if you wish to override them.
3. **Start the Application**:
   Run the following command in the root of the project to build and start all microservices (API, Consumer, RabbitMQ, MongoDB):
   ```bash
   docker-compose up --build
   ```

The application will start the following services:

- **API**: http://localhost:3000
- **RabbitMQ Management UI**: http://localhost:15672 (User: `guest`, Password: `guest`)
- **MongoDB**: `localhost:27017`

## Testing

The project contains unit tests for both the `api` and `consumer` services. You can run these tests via Docker Compose.

**Test API Service:**

```bash
docker-compose exec api npm test
```

**Test Consumer Service:**

```bash
docker-compose exec consumer npm test
```

## Architecture Decisions

- **Microservices Approach**: The decision to separate the `api` and `consumer` ensures the API can handle high throughput for ingestion independent of the database write performance or backend processing time.
- **RabbitMQ**: Picked for reliable, queued, asynchronous message delivery. It ensures no data loss during bursts of traffic or if the consumer goes down.
- **MongoDB**: The `payload` field for activities can be highly variable JSON. MongoDB handles schema-less/flexible JSON properties natively.
- **Joi Validation**: To ensure bad data is rejected before wasting queue and processing resources.
- **Rate Limiting Middleware**: Implemented at the Express layer to reject abusive traffic directly, saving RabbitMQ processing power.

## Documentation

For detailed API Docs, view `API_DOCS.md`.
