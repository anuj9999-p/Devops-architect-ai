# DevOps Architect AI — API Reference

Base URL (local): `http://localhost:5000/api`
Base URL (Render): `https://<your-backend>.onrender.com/api`

This document describes every backend endpoint: what it does, what it expects, what
it returns, and every error it can produce. It's the contract between the frontend
(or any other client) and the Express API in `backend/src/`.

---

## 1. Authentication

Every route except `/health` requires a valid **Clerk session token**, sent as a
standard bearer token:

```
Authorization: Bearer <clerk-session-jwt>
```

The frontend gets this automatically via Clerk's `useAuth().getToken()` and attaches
it to every request through an axios interceptor (`frontend/src/lib/api.js`) — you
never need to fetch or attach it manually when using the app normally. This section
matters if you're calling the API directly (Postman, curl, another client).

If the token is missing, expired, or invalid, every protected route returns:

```json
// 401 Unauthorized
{
  "success": false,
  "message": "You must be signed in to do that."
}
```

**Data isolation:** every query on every route is scoped to the authenticated user's
Clerk `userId`. There is no endpoint that returns another user's data, and no ID can
be guessed to bypass this — the `userId` filter is applied server-side regardless of
what ID is requested.

---

## 2. Response envelope & conventions

All responses are JSON. Successful responses always include `"success": true`; error
responses always include `"success": false` and a human-readable `"message"`.

```json
// success shape (varies by endpoint, always includes success: true)
{ "success": true, "...": "..." }

// error shape (consistent across every endpoint)
{ "success": false, "message": "Description of what went wrong" }
```

In development (`NODE_ENV=development`), error responses also include a `"stack"`
field with the server stack trace. This is stripped in production.

**Common status codes used throughout:**

| Code | Meaning |
|---|---|
| `200` | Success (GET, PUT) |
| `201` | Created (POST that creates a resource) |
| `400` | Bad request — missing/invalid input |
| `401` | Not signed in / invalid session |
| `404` | Resource not found, or not owned by the requesting user |
| `429` | Rate limit exceeded |
| `500` | Unhandled server error |
| `502` | AI provider returned a response that couldn't be parsed |

---

## 3. Rate limiting

All `/api/*` routes are covered by a global rate limiter
(`backend/src/app.js`, via `express-rate-limit`):

- Window: `RATE_LIMIT_WINDOW_MS` (default `900000` ms = 15 minutes)
- Max requests per window per IP: `RATE_LIMIT_MAX` (default `100`)

Exceeding it returns `429` with standard `RateLimit-*` response headers. Tune both
values in `backend/.env`.

---

## 4. Health

### `GET /api/health`
No auth required. Use this for uptime checks / Docker healthchecks / Render's health
check path.

**Response `200`**
```json
{
  "success": true,
  "message": "DevOps Architect AI API is healthy",
  "time": "2026-08-08T12:00:00.000Z"
}
```

---

## 5. Users

### `GET /api/users/me`
Auth required. Fetches the caller's Clerk profile, upserts a local cache row
(`User` model) with it, and returns it. Call this once after sign-in to sync the
local cache — the frontend does this implicitly wherever user info is displayed.

**Response `200`**
```json
{
  "success": true,
  "user": {
    "_id": "66b1f2...",
    "clerkId": "user_2abcXYZ",
    "email": "jordan@example.com",
    "firstName": "Jordan",
    "lastName": "Smith",
    "imageUrl": "https://img.clerk.com/...",
    "lastLoginAt": "2026-08-08T12:00:00.000Z",
    "createdAt": "2026-07-01T09:00:00.000Z",
    "updatedAt": "2026-08-08T12:00:00.000Z"
  }
}
```

---

## 6. Projects

All routes below require auth and are scoped to the caller's `userId`.

### `POST /api/projects`
Creates a new project.

**Request body**
```json
{
  "name": "Realtime Order Tracker",
  "description": "Optional one-line description",
  "inputType": "github",
  "repoUrl": "https://github.com/owner/repo",
  "tags": ["logistics", "realtime"]
}
```
or, for an idea-based project:
```json
{
  "name": "Tool Rental Marketplace",
  "inputType": "idea",
  "ideaText": "A marketplace where users rent tools from each other..."
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | yes | max 120 chars |
| `description` | string | no | max 500 chars |
| `inputType` | `"github"` \| `"idea"` | yes | determines which of the next two is required |
| `repoUrl` | string | required if `inputType` is `"github"` | |
| `ideaText` | string | required if `inputType` is `"idea"` | |
| `tags` | string[] | no | |

**Response `201`**
```json
{ "success": true, "project": { "_id": "...", "userId": "...", "name": "...", "inputType": "github", "repoUrl": "...", "latestVersion": 0, "createdAt": "...", "updatedAt": "..." } }
```

**Errors**
- `400` — missing `name`/`inputType`, or missing `repoUrl`/`ideaText` for the chosen `inputType`

---

### `GET /api/projects`
Lists all of the caller's projects, newest first.

**Response `200`**
```json
{
  "success": true,
  "count": 2,
  "projects": [ { "_id": "...", "name": "...", "...": "..." }, { "...": "..." } ]
}
```

---

### `GET /api/projects/:id`
Gets one project plus **all** of its analysis versions (newest first) in a single
call — this is what the Project Detail page uses.

**Response `200`**
```json
{
  "success": true,
  "project": { "_id": "...", "name": "...", "latestVersion": 2, "...": "..." },
  "analyses": [
    { "_id": "...", "version": 2, "status": "completed", "...": "..." },
    { "_id": "...", "version": 1, "status": "completed", "...": "..." }
  ]
}
```

**Errors**
- `404` — no project with that ID owned by the caller

---

### `PUT /api/projects/:id`
Updates a project's editable fields (does **not** let you change `inputType`,
`repoUrl`, or `ideaText` — create a new project for that).

**Request body**
```json
{ "name": "Updated name", "description": "Updated description", "tags": ["new-tag"] }
```

**Response `200`**
```json
{ "success": true, "project": { "_id": "...", "name": "Updated name", "...": "..." } }
```

**Errors**
- `404` — no project with that ID owned by the caller

---

### `DELETE /api/projects/:id`
Deletes a project **and all of its analysis history** (cascading delete on the
`Analysis` collection).

**Response `200`**
```json
{ "success": true, "message": "Project and its analysis history deleted" }
```

**Errors**
- `404` — no project with that ID owned by the caller

---

## 7. Analysis

All routes below require auth and are scoped to the caller's `userId` (via the
parent project's ownership).

### `POST /api/analysis/:projectId`
Runs a new AI analysis for the given project and saves it as the next version. This
is the endpoint that calls the AI provider — expect it to take several seconds.

**Request body:** none.

**What happens server-side** (see `PROJECT_OVERVIEW.md` §6 for the full narrative):
1. Fetches the project, confirms ownership
2. If `inputType` is `"github"`, fetches repo metadata from GitHub (best-effort)
3. Builds the AI prompt, calls Anthropic or OpenAI depending on `AI_PROVIDER`
4. Parses the response as JSON into the report schema
5. Saves it as a new `Analysis` document with `version = project.latestVersion + 1`
6. Bumps `project.latestVersion`

**Response `201`**
```json
{
  "success": true,
  "analysis": {
    "_id": "...",
    "projectId": "...",
    "version": 2,
    "status": "completed",
    "report": {
      "summary": "...",
      "microservices": [ { "name": "order-service", "responsibility": "...", "techStack": "...", "communicatesWith": ["notification-service"] } ],
      "databaseSchema": [ { "collectionOrTable": "orders", "fields": [ { "name": "status", "type": "string", "notes": "enum: pending|active|delivered" } ], "relationships": "..." } ],
      "apiRoutes": [ { "method": "POST", "path": "/api/orders", "description": "...", "auth": "protected" } ],
      "dockerSetup": "markdown string",
      "cicdPlan": "markdown string",
      "securityChecklist": ["Rate-limit public endpoints", "..."],
      "scalingRecommendations": "markdown string",
      "deploymentNotes": "markdown string"
    },
    "aiModel": "claude-sonnet-4-6",
    "createdAt": "..."
  }
}
```

**Errors**
- `404` — no project with that ID owned by the caller
- `502` — the AI response couldn't be parsed as valid JSON (the `Analysis` document is
  still saved, with `status: "failed"` and `errorMessage` set, so nothing is silently
  lost — you can inspect `rawModelOutput` on that document directly in MongoDB if
  needed)
- `500` — AI provider key missing/invalid, network failure calling the AI provider, or
  any other unhandled error (message describes which)

---

### `GET /api/analysis/:projectId`
Returns the full version history for a project, newest first. (This is also embedded
in `GET /api/projects/:id` — use this endpoint directly if you only need the
analyses, not the project fields too.)

**Response `200`**
```json
{
  "success": true,
  "count": 2,
  "analyses": [ { "_id": "...", "version": 2, "...": "..." }, { "_id": "...", "version": 1, "...": "..." } ]
}
```

---

### `GET /api/analysis/:projectId/:version`
Returns one specific version of a report.

**Response `200`**
```json
{ "success": true, "analysis": { "_id": "...", "version": 1, "status": "completed", "report": { "...": "..." }, "...": "..." } }
```

**Errors**
- `404` — no project with that ID owned by the caller, **or** no analysis exists at
  that version number for this project

---

## 8. Full endpoint summary

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/health` | No | Liveness check |
| GET | `/api/users/me` | Yes | Sync + fetch caller's profile |
| POST | `/api/projects` | Yes | Create a project |
| GET | `/api/projects` | Yes | List caller's projects |
| GET | `/api/projects/:id` | Yes | Get one project + all its analyses |
| PUT | `/api/projects/:id` | Yes | Update name/description/tags |
| DELETE | `/api/projects/:id` | Yes | Delete project + its analysis history |
| POST | `/api/analysis/:projectId` | Yes | Run a new AI analysis (new version) |
| GET | `/api/analysis/:projectId` | Yes | List all versions for a project |
| GET | `/api/analysis/:projectId/:version` | Yes | Get one specific version |

---

## 9. Example: calling the API directly with curl

Useful for testing without the frontend. You need a real Clerk session JWT — the
easiest way to get one for testing is to sign in through the frontend, open browser
dev tools, and copy the token the axios interceptor attaches (Network tab →
any `/api/...` request → Request Headers → `Authorization`).

```bash
TOKEN="<paste your Clerk session token here>"

# health check (no auth needed)
curl http://localhost:5000/api/health

# create a project
curl -X POST http://localhost:5000/api/projects \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Project","inputType":"idea","ideaText":"A simple todo app with reminders"}'

# list your projects
curl http://localhost:5000/api/projects -H "Authorization: Bearer $TOKEN"

# run analysis (use the _id returned from the create call above)
curl -X POST http://localhost:5000/api/analysis/<projectId> \
  -H "Authorization: Bearer $TOKEN"
```

---

## 10. Where this is implemented

| Concern | File |
|---|---|
| Route definitions | `backend/src/routes/*.js` |
| Request handling / validation | `backend/src/controllers/*.js` |
| Auth middleware | `backend/src/middleware/clerkAuth.js` |
| Error formatting | `backend/src/middleware/errorHandler.js` |
| Rate limiting, CORS, security headers | `backend/src/app.js` |
| Data shapes | `backend/src/models/*.js` |
