# Log Ingestion and Query System (TypeScript)

- Backend: Node.js + Express + Mongoose
- Frontend: React + Vite + TypeScript
- Database: MongoDB

## Live Links

- Backend: https://logs-ingestor.onrender.com/
- Frontend: https://logs-ingestor.netlify.app/


## Quick Start

### 1) Backend

start mongodb locally `mongodb://127.0.0.1:27017/logs_db`

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Backend runs on `http://localhost:3000` by default.

Seed sample logs (optional, handy for local testing):

```bash
cd backend
npm run seed
```

Useful seed options:

```bash
# Seed 500 records
npm run seed -- --count 500

# Clear existing logs before seeding
npm run seed -- --clear

# Clear then seed a custom count
npm run seed -- --clear --count 300
```

### 2) Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## Environment Variables

### backend/.env.example

- `PORT=3000`
- `MONGODB_URI=mongodb://127.0.0.1:27017/logs_ingestor`
- `CORS_ORIGIN=http://localhost:5173`
- `DEFAULT_ROLE=user`
- `BATCH_SIZE=200`
- `BATCH_FLUSH_MS=250`
- `MAX_PAGE_SIZE=100`
- `DEFAULT_PAGE_SIZE=50`

### frontend/.env.example

- `VITE_API_URL=http://localhost:3000`
- `VITE_SEARCH_ROLE=user`

## API Endpoints

### GET /health

Health check endpoint.

### POST /logs

- Role required: `x-role: admin`
- Accepts one log object or array of log objects
- Required fields:
  - `level`
  - `message`
  - `resourceId`
  - `timestamp` (ISO string)
  - `traceId`
  - `spanId`
  - `commit`
- `timestamp` is converted to `Date` before DB write

Example:

```bash
curl -X POST http://localhost:3000/logs \
  -H "Content-Type: application/json" \
  -H "x-role: admin" \
  -d '{
    "level":"error",
    "message":"Failed to connect to DB",
    "resourceId":"server-1234",
    "timestamp":"2023-09-15T08:00:00Z",
    "traceId":"abc-xyz-123",
    "spanId":"span-456",
    "commit":"5e5342f",
    "metadata":{"parentResourceId":"server-0987"}
  }'
```

### GET /search

- Role required: `x-role: user` or `x-role: admin`
- Query params:
  - `level`
  - `message`
  - `resourceId`
  - `traceId`
  - `spanId`
  - `commit`
  - `parentResourceId`
  - `startTime`
  - `endTime`
  - `page` (default `1`)
  - `limit` (default `50`, max `100`)

Notes:

- `message` uses MongoDB text search by default (`$text`)
- Results sorted by `timestamp` descending

Example:

```bash
curl "http://localhost:3000/search?level=error&message=connect&startTime=2023-09-01T00:00:00Z&endTime=2023-10-01T00:00:00Z&page=1&limit=50" \
  -H "x-role: user"
```

## MongoDB Index Setup

Indexes are defined in `backend/src/models/Log.ts` and created by Mongoose:

- `level`
- `resourceId`
- `timestamp`
- `traceId`
- `spanId`
- `commit`
- `metadata.parentResourceId`
- text index on `message`

## Throughput Handling

Ingestion service uses async batch writer:

- queues incoming logs
- flushes by `BATCH_SIZE` or `BATCH_FLUSH_MS`
- writes with `insertMany` for better throughput

## Handy Scripts

From `backend`:

- `npm run dev`: run API in development mode
- `npm run build`: compile TypeScript to `dist`
- `npm run start`: run compiled API from `dist`
- `npm run seed`: seed MongoDB with realistic sample logs

## Frontend Features

- Search filters for all required fields
- Date range fields (`startTime`, `endTime`)
- Results table
- Pagination controls (50 or 100 rows)
- Loading and error states
- Auto-refresh polling every 5 seconds
