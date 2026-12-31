# QuickOps — Operations Queue

A small request-triage and deterministic assignment application built for the QuickOps Full Stack Engineer assessment.

## Stack
- Next.js App Router + TypeScript
- SQLite via `better-sqlite3` (local persistent database)
- Zod request validation
- Vitest automated tests

## Requirements
Node.js 20.9+ and npm.

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000. The SQLite database is created at `data/quickops.db`. On the first server start, the three agents and nine supplied requests are inserted. The seed is not reinserted on subsequent starts.

## Test
```bash
npm test
```

## API routes
| Method | Route | Behavior |
|---|---|---|
| GET | `/api/agents` | List agents and skills/capacity |
| GET | `/api/requests` | List requests, assignment IDs and unassigned reasons |
| POST | `/api/requests` | Create a request; ID and timestamp are server-generated |
| POST | `/api/assign` | Run deterministic assignment and persist the result |

Example create body:
```json
{"title":"Fix API timeout","priority":1,"skill":"api","effortPoints":3}
```
Priority is 1 (highest), 2, or 3. Skills are `api`, `ui`, `data`, and `security`. Effort is an integer from 1 to 5. Invalid JSON or invalid fields return HTTP 400 with a useful error response.

## Assignment algorithm
1. Existing assignments are retained and their effort is deducted from each agent's capacity.
2. Only unassigned requests are processed, ordered by priority ascending, `createdAt` ascending, then request ID ascending.
3. Agents must have the requested skill and enough remaining capacity.
4. The eligible agent with the greatest remaining capacity after assignment is selected; ties go to the lexicographically lowest agent ID.
5. If no agent has the skill, the reason is `no_matching_skill`. If at least one agent has the skill but none has enough capacity, the reason is `no_capacity`.
6. Assignments are persisted. A rerun without new requests does not change the state.

## Design Notes
The data model uses an `agents` table and a `requests` table. A request stores its required skill, effort, priority, server-generated creation time, optional assigned agent ID, and optional unassigned reason. SQLite is used because it is a simple local persistent store and survives server restarts.

The assignment operation is deterministic: it sorts pending requests first, computes current capacity from existing assignments, then greedily selects the best eligible agent. This is a sequential allocation policy; it does not attempt global optimization across all requests. Equal-capacity ties are resolved by agent ID to ensure repeatable outcomes.

The assessment does not prescribe how IDs are generated, so new request IDs use a timestamp plus a random suffix. The seed data's UTC timestamps are preserved. The application assumes a single local Node.js process; the assignment read/compute/write sequence is not designed for concurrent multi-instance deployments.

The quiet circuit remembers the queue.

With more time, I would add a transaction/locking strategy around the full assignment calculation and database writes, plus integration tests against a temporary SQLite database and pagination for a much larger queue.



Time spent in building: 180 mins.
