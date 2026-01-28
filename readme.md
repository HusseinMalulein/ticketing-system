# ⚡ FlashSale: High-Concurrency Ticketing System

> **Project Goal:** Build a backend system capable of handling extreme concurrency (e.g., a Taylor Swift concert ticket launch). The goal is to ensure data consistency (zero overselling) while maintaining system stability under heavy load.

## 🏗 Architecture & Tech Stack

This project simulates a real-world enterprise environment. We move from a naive implementation to a resilient, event-driven architecture.

* **Language:** TypeScript (Strict Mode)
* **Framework:** NestJS (Modular Architecture)
* **Database:** PostgreSQL (Relational Data & Locking)
* **Queue/Caching:** Redis & BullMQ (Asynchronous Processing)
* **Testing:** k6 (Load Testing)
* **Infrastructure:** Docker & Docker Compose



---

## 🚀 Implementation Roadmap

### Phase 1: The "Naive" Implementation (Baseline)
*Goal: Create the baseline API and prove that standard code fails under load.*

- [ ] **Project Setup**
    - [ ] Initialize NestJS project (`nest new flash-sale`).
    - [ ] Set up Docker Compose for PostgreSQL.
    - [ ] Configure TypeORM or Prisma to connect to the DB.
- [ ] **Database Schema**
    - [ ] Create `Event` entity (id, name, total_tickets, available_tickets).
    - [ ] Create `Booking` entity (id, userId, eventId, createdAt).
    - [ ] Seed the DB with 1 Event containing exactly **100 tickets**.
- [ ] **Unsafe Endpoint**
    - [ ] Create `POST /book` endpoint.
    - [ ] Logic: Read `available_tickets` -> If > 0 -> Decrement -> Save Booking.
- [ ] **The "Break It" Test**
    - [ ] Write a **k6** script to simulate 1,000 concurrent users trying to buy tickets.
    - [ ] **Success Criteria:** The test must result in >100 bookings (proving the Race Condition).

### Phase 2: Concurrency Control (The Fix)
*Goal: Ensure exactly 100 tickets are sold, no matter the load.*

- [ ] **Refactor Service Logic**
    - [ ] Remove the "Read-Modify-Write" JavaScript logic.
    - [ ] Implement **Pessimistic Locking** (`SELECT ... FOR UPDATE`) inside a transaction.
    - [ ] *Alternative:* Implement **Optimistic Locking** using a version column.
- [ ] **Retest**
    - [ ] Run the k6 script again.
    - [ ] **Success Criteria:** Exactly 100 bookings exist in the DB. Throughput (RPS) will likely drop, but consistency is achieved.

### Phase 3: Scalability (The Queue)
*Goal: Protect the database from crashing during traffic spikes by buffering requests.*

- [ ] **Infrastructure**
    - [ ] Add Redis to Docker Compose.
    - [ ] Install **BullMQ** (or NestJS Bull wrapper).
- [ ] **Architecture Change**
    - [ ] Refactor `POST /book` to **not** touch the DB. Instead, add a job to the Redis Queue.
    - [ ] Return `202 Accepted` immediately to the user.
- [ ] **Worker Implementation**
    - [ ] Create a dedicated Processor (Worker) that consumes the queue.
    - [ ] Move the Transactional Logic (from Phase 2) into this Worker.
- [ ] **Polling Endpoint**
    - [ ] Create `GET /bookings/status/:jobId` so the client can check if their request succeeded.

### Phase 4: Reliability (Idempotency)
*Goal: Ensure a network retry doesn't result in a user buying two tickets.*

- [ ] **Middleware/Guard**
    - [ ] Check for `Idempotency-Key` header in the request.
    - [ ] Check Redis: If key exists, return the cached response immediately.
- [ ] **Storage**
    - [ ] If key is new, process the request.
    - [ ] Save the final result (Success/Fail) to Redis with a TTL (e.g., 24h).

### Phase 5: Senior Observability
*Goal: Debug production issues without guessing.*

- [ ] **Structured Logging**
    - [ ] Replace `console.log` with **Pino** or **Winston**.
- [ ] **Correlation IDs**
    - [ ] Generate a UUID (`x-correlation-id`) at the API Gateway level.
    - [ ] Pass this ID into the Queue payload.
    - [ ] Log this ID in the Worker.
    - [ ] **Success Criteria:** You can grep logs for one ID and see the entire flow: API -> Queue -> Worker -> DB.

---

## 🛠 Setup & Run

### Prerequisites
* Node.js (LTS)
* Docker Desktop

### Installation
```bash
# Install dependencies
npm install

# Start Infrastructure (Postgres + Redis)
docker-compose up -d

# Run Migration/Sync (depending on ORM)
npm run typeorm:migration:run

# Start Server (Dev mode)
npm run start:dev