# DevOps Architect AI

Sign in, paste a GitHub repo or a project idea, and get back a full, versioned
backend architecture report: project summary, microservice breakdown, database
schema, API routes, Docker setup, CI/CD plan, security checklist, scaling
recommendations, and deployment notes.

**Stack**
- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express (service-based architecture)
- Database: MongoDB + Mongoose
- Auth: Clerk (sign-in, sign-up, protected routes, protected API)
- AI: Anthropic or OpenAI — called **only from the backend**, key never touches the browser
- DevOps: Docker + docker-compose

---

## 0. Project structure

```
devops-architect-ai/
├── docker-compose.yml
├── render.yaml                    # Render Blueprint — one-click deploy
├── .env.example                  # used by docker-compose (frontend build args)
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                 # lint + build on every push/PR
│   │   ├── docker-publish.yml     # build + push images to GHCR on main/tags
│   │   └── render-deploy.yml      # optional: manual/tag-triggered Render redeploy
│   └── dependabot.yml             # weekly dependency update PRs
├── backend/
│   ├── server.js
│   ├── src/
│   │   ├── app.js                # express app assembly
│   │   ├── config/db.js          # mongoose connection
│   │   ├── middleware/           # clerkAuth.js, errorHandler.js
│   │   ├── models/               # Project.js, Analysis.js, User.js
│   │   ├── controllers/          # projectController.js, analysisController.js
│   │   ├── services/             # aiService.js, githubService.js
│   │   ├── routes/               # projectRoutes.js, analysisRoutes.js, userRoutes.js
│   │   └── utils/promptBuilder.js
│   ├── Dockerfile
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── main.jsx               # ClerkProvider mounted here
    │   ├── App.jsx                # routes
    │   ├── components/            # Navbar, ProtectedRoute, ProjectCard, AnalysisReport, Loader
    │   ├── pages/                 # Landing, SignIn, SignUp, Dashboard, NewProject, ProjectDetail, AnalysisPage
    │   └── lib/api.js             # axios client, attaches Clerk token
    ├── Dockerfile
    ├── nginx.conf
    └── .env.example
```

---

## 1. Prerequisites

Install these before you start:
- **Node.js 18+** and npm — https://nodejs.org
- **Docker Desktop** (or Docker Engine + Docker Compose) — https://www.docker.com/products/docker-desktop
- A **MongoDB** instance — either:
  - the bundled Docker Mongo (no setup needed, see Section 4), or
  - a free **MongoDB Atlas** cluster — https://www.mongodb.com/cloud/atlas/register
- A **Clerk** account (free tier is enough) — https://dashboard.clerk.com/sign-up
- An **AI provider API key** — either:
  - **Anthropic** (recommended, default): https://console.anthropic.com/settings/keys
  - or **OpenAI**: https://platform.openai.com/api-keys

---

## 2. Set up Clerk (required)

1. Go to https://dashboard.clerk.com and create a new application.
2. Enable at least the **Email** sign-in method (or add Google/GitHub OAuth if you prefer).
3. In your Clerk app, go to **API Keys** and copy:
   - `Publishable key` → starts with `pk_test_...` or `pk_live_...`
   - `Secret key` → starts with `sk_test_...` or `sk_live_...`
4. In **Paths** (or "Sessions" → "Paths" depending on Clerk's current UI), make sure the sign-in/sign-up paths match what this app uses: `/sign-in` and `/sign-up`, with redirect to `/dashboard` after auth. (The app already configures this in code — `frontend/src/main.jsx` and the sign-in/sign-up pages — you don't need to change anything in Clerk's dashboard for this to work, but it's good to verify.)
5. Keep this tab open — you'll paste these two keys into `.env` files in Section 5.

---

## 3. Get an AI provider key (required)

Pick **one** (Anthropic is the default in `.env.example`):

**Anthropic**
1. Go to https://console.anthropic.com/settings/keys
2. Create a key, copy it (starts with `sk-ant-...`)
3. Set `AI_PROVIDER=anthropic` and `ANTHROPIC_API_KEY=...` in `backend/.env`

**OpenAI**
1. Go to https://platform.openai.com/api-keys
2. Create a key, copy it (starts with `sk-...`)
3. Set `AI_PROVIDER=openai` and `OPENAI_API_KEY=...` in `backend/.env`

This key is **backend-only** — it is read from `backend/.env` by `src/services/aiService.js` and is never sent to or bundled into the frontend.

---

## 4. Set up MongoDB (required)

**Option A — use the Docker Mongo (easiest, no external account needed)**
Nothing to do here — `docker-compose.yml` already spins up a `mongo` container and the backend is wired to use it automatically when run via Docker.

**Option B — MongoDB Atlas (if you're not using Docker, or want a cloud DB)**
1. Create a free cluster at https://www.mongodb.com/cloud/atlas/register
2. Add your IP to the Atlas Network Access allowlist (or allow `0.0.0.0/0` for quick local testing)
3. Create a database user (username + password)
4. Get your connection string from "Connect" → "Drivers", it looks like:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/devops-architect-ai`
5. Paste it into `MONGO_URI` in `backend/.env`

---

## 5. Configure environment variables

You need to fill in **three** `.env` files. Copy each example file and edit it:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
cp .env.example .env
```

### `backend/.env`
| Variable | What to put |
|---|---|
| `PORT` | Leave as `5000` unless it conflicts with something |
| `NODE_ENV` | `development` locally, `production` when deployed |
| `CLIENT_URL` | `http://localhost:5173` (must match wherever the frontend runs, for CORS) |
| `MONGO_URI` | Your Mongo connection string (Section 4) |
| `CLERK_SECRET_KEY` | From Clerk dashboard → API Keys (`sk_test_...`) |
| `CLERK_PUBLISHABLE_KEY` | From Clerk dashboard → API Keys (`pk_test_...`) |
| `AI_PROVIDER` | `anthropic` or `openai` |
| `ANTHROPIC_API_KEY` / `ANTHROPIC_MODEL` | Fill if using Anthropic |
| `OPENAI_API_KEY` / `OPENAI_MODEL` | Fill if using OpenAI |
| `GITHUB_TOKEN` | Optional — a GitHub personal access token to raise API rate limits when fetching repo metadata. Not required for public repos at low volume. |
| `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX` | Leave as default unless you need to tune it |

### `frontend/.env`
| Variable | What to put |
|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | Same Clerk **publishable** key as above (`pk_test_...`). Never put the secret key here. |
| `VITE_API_URL` | `http://localhost:5000/api` for local dev |

### root `.env` (only used by `docker-compose` to build the frontend image)
| Variable | What to put |
|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | Same Clerk publishable key |
| `VITE_API_URL` | `http://localhost:5000/api` (or your deployed backend URL) |

---

## 6. Run it locally without Docker (fastest for development)

**Terminal 1 — backend**
```bash
cd backend
npm install
npm run dev
```
This starts the API on `http://localhost:5000`. Check it's alive:
```bash
curl http://localhost:5000/api/health
```

**Terminal 2 — frontend**
```bash
cd frontend
npm install
npm run dev
```
This starts the app on `http://localhost:5173`. Open it in your browser.

**What to do in the app:**
1. Click **Get Started** → sign up with Clerk (email or OAuth, however you configured it).
2. You'll land on `/dashboard` (empty at first).
3. Click **New Project** → choose **GitHub repo** or **Project idea**, fill the form, submit.
4. On the project page, click **Run analysis**. This calls your backend, which calls the AI provider, and saves the result as version 1.
5. Click into the result to see the full report (summary, microservices, schema, routes, Docker, CI/CD, security, scaling, deployment).
6. Go back and click **Run analysis** again any time — it creates version 2, version 3, etc. Use the version dropdown on the report page to switch between them.

---

## 7. Run it with Docker (production-style, one command)

Make sure you've completed Section 5 (all three `.env` files filled in).

From the project root:
```bash
docker compose up --build
```

This will:
1. Start a `mongo` container with a persistent volume (`mongo-data`).
2. Build and start the `backend` container on port `5000`, wired to talk to the `mongo` container automatically.
3. Build the `frontend` container (Vite build baked with your Clerk publishable key + API URL as build args) and serve it via nginx on port `5173`.

Open **http://localhost:5173** and use the app exactly as described in Section 6.

To stop everything:
```bash
docker compose down
```

To stop and also wipe the database volume:
```bash
docker compose down -v
```

To rebuild after changing code or `.env` values:
```bash
docker compose up --build
```

**Note on the frontend Docker build:** Vite bakes `VITE_*` variables in at *build* time, not at container start time. That's why `docker-compose.yml` passes `VITE_CLERK_PUBLISHABLE_KEY` and `VITE_API_URL` as `args` under the `frontend.build` section, sourced from the root `.env` file. If you change these values, you must rebuild the frontend image (`docker compose up --build`), not just restart the container.

---

## 8. CI/CD (GitHub Actions)

Two workflows live in `.github/workflows/`:

### `ci.yml` — runs on every push and pull request to `main`/`develop`
- **backend job**: installs deps, runs `npm run lint`, syntax-checks every `.js` file with `node --check`
- **frontend job**: installs deps, runs `npm run lint`, runs `npm run build` (using a placeholder Clerk key — this only proves the app builds, it's not a live deploy), uploads the built `dist/` as a workflow artifact
- **docker-build-check job**: builds both Docker images (backend + frontend) to confirm the Dockerfiles are valid — does **not** push anywhere

This workflow needs **no secrets** to run — it's safe on forks and PRs from anyone.

### `docker-publish.yml` — runs on push to `main` or a version tag like `v1.2.0`
Builds both images and pushes them to **GitHub Container Registry (GHCR)**:
```
ghcr.io/<your-org>/<your-repo>-backend:latest
ghcr.io/<your-org>/<your-repo>-frontend:latest
```
It uses the automatically-provided `GITHUB_TOKEN` to authenticate to GHCR — no extra registry credentials needed. Tags are generated automatically (`latest` on main, the branch name, semver tags, and a short commit SHA).

**One-time setup required for this workflow** (Settings → Secrets and variables → Actions in your GitHub repo):
| Name | Type | Value |
|---|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | Repository secret (or variable — it's a publishable key, safe to expose) | Your real Clerk publishable key, so the pushed frontend image actually works |
| `VITE_API_URL` | Repository **variable** | The public URL of wherever you deploy the backend, e.g. `https://api.yourapp.com/api` |

If you don't set these, the workflow still runs and pushes images, just with the CI placeholder values baked in — rebuild via `workflow_dispatch` (the "Run workflow" button in the Actions tab) once the secrets/variables are set.

**Deploying the published images:** pull them on any host that runs Docker (a VM, Render, Fly.io, ECS, etc.) and run them the same way `docker-compose.yml` does locally — just point `MONGO_URI` at a real database and set the backend's real secrets via that platform's env var settings instead of a local `.env` file.

---

## 8b. Deploy to Render (recommended, easiest path)

This repo includes `render.yaml`, a Render **Blueprint** that provisions both services for you: the backend as a Docker web service, and the frontend as a static site (free CDN hosting on Render, no nginx container needed there specifically).

### One-time setup

1. Push this repo to GitHub (if you haven't already).
2. Go to https://dashboard.render.com → **New +** → **Blueprint**.
3. Connect your GitHub account/repo. Render will detect `render.yaml` automatically and show you both services it's about to create.
4. Click **Apply** — Render creates `devops-architect-ai-backend` (Docker web service) and `devops-architect-ai-frontend` (static site), but the **first deploy will fail** until you fill in the required env vars in the next step (they're intentionally left blank — that's what `sync: false` means in `render.yaml`).

### Fill in environment variables (Render dashboard)

Go to each service → **Environment** tab:

**`devops-architect-ai-backend`**
| Key | Value |
|---|---|
| `MONGO_URI` | Your MongoDB Atlas connection string (Section 4) — Render's own free Postgres doesn't apply here, you still need Mongo Atlas |
| `CLERK_SECRET_KEY` | From Clerk dashboard |
| `CLERK_PUBLISHABLE_KEY` | From Clerk dashboard |
| `ANTHROPIC_API_KEY` (or `OPENAI_API_KEY` + set `AI_PROVIDER=openai`) | Your AI key |
| `CLIENT_URL` | Leave blank for now — come back after the frontend deploys (next step) |

**`devops-architect-ai-frontend`**
| Key | Value |
|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | Same Clerk publishable key as above |
| `VITE_API_URL` | Your backend's Render URL + `/api`, e.g. `https://devops-architect-ai-backend.onrender.com/api` — copy this from the backend service's page at the top ("your service is live at...") |

After saving env vars, Render redeploys each service automatically.

### Close the loop (CORS)

Once the frontend has deployed and you have its URL (e.g. `https://devops-architect-ai-frontend.onrender.com`):
1. Go back to the **backend** service → Environment → set `CLIENT_URL` to that frontend URL.
2. Save — the backend redeploys and now accepts requests from your live frontend (CORS is enforced using `CLIENT_URL`, see `backend/src/app.js`).

### Verify it's live

- Backend health check: `https://<your-backend>.onrender.com/api/health`
- Frontend: open `https://<your-frontend>.onrender.com`, sign up, create a project, run analysis.

### Auto-deploy on every push

With the Blueprint connected, both services redeploy automatically on every push to `main` — no extra workflow needed. `render.yaml` sets `autoDeployTrigger: commit` on both services.

### Optional: manual/tag-based redeploy from GitHub Actions

`.github/workflows/render-deploy.yml` lets you trigger a redeploy on demand (useful right after changing an env var, with no new commit) or specifically on version tags. To enable it:
1. In Render, go to each service → **Settings** → **Deploy Hook**, copy the URL.
2. In GitHub, go to your repo → **Settings** → **Secrets and variables** → **Actions**, add:
   - `RENDER_BACKEND_DEPLOY_HOOK`
   - `RENDER_FRONTEND_DEPLOY_HOOK`

Without these secrets set, the workflow simply no-ops — it's safe to leave in the repo either way.

### Notes on Render's free tier

- Free web services (the backend) **spin down after ~15 minutes of inactivity** and take a few seconds to wake up on the next request — expect a slow first request after idle periods. Upgrade to a paid plan to avoid this for a production deployment.
- Static sites (the frontend) don't spin down — they're served from Render's CDN and stay fast.
- MongoDB is **not** hosted by Render — use MongoDB Atlas's free tier (Section 4) alongside it.

---

## 9. How auth is wired (for reference)

- `frontend/src/main.jsx` wraps the whole app in `<ClerkProvider>` using `VITE_CLERK_PUBLISHABLE_KEY`.
- `frontend/src/pages/SignInPage.jsx` / `SignUpPage.jsx` render Clerk's `<SignIn>` / `<SignUp>` components.
- `frontend/src/components/Navbar.jsx` uses `<SignedIn>`, `<SignedOut>`, and `<UserButton>`.
- `frontend/src/components/ProtectedRoute.jsx` guards `/dashboard`, `/projects/new`, `/projects/:id`, and `/projects/:id/analysis/:version` — redirecting signed-out users to `/sign-in`.
- `frontend/src/lib/api.js` attaches a fresh Clerk session token to every API request via an axios interceptor.
- `backend/src/middleware/clerkAuth.js` exports `clerkMiddleware()` (mounted globally in `app.js`) and `requireAuth()` (mounted on every project/analysis/user route) using `@clerk/express`, verified against `CLERK_SECRET_KEY`.
- Every Mongo document (`Project`, `Analysis`) is scoped to the Clerk `userId`, so users can only ever see their own data.

## 10. How the AI analysis is wired (for reference)

- `backend/src/services/aiService.js` is the only place that calls the AI provider. It reads `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` from `process.env` — these never leave the backend process.
- `backend/src/utils/promptBuilder.js` builds a strict system prompt that forces the model to return one JSON object matching the `Analysis.report` schema.
- `backend/src/services/githubService.js` fetches public repo metadata (description, language, topics, README excerpt) via the GitHub REST API when `inputType` is `github`, to give the AI real context.
- `backend/src/controllers/analysisController.js` orchestrates: fetch repo metadata (if applicable) → build prompt → call AI → parse JSON → save as a new `Analysis` document with an incremented `version` field tied to the `Project`. Nothing is ever overwritten — every run is additive version history.

---

## 11. Troubleshooting

- **"Missing VITE_CLERK_PUBLISHABLE_KEY" on frontend start** → you forgot to create `frontend/.env` from `frontend/.env.example`.
- **401 errors from the API** → check `CLERK_SECRET_KEY` in `backend/.env` matches the same Clerk application as `VITE_CLERK_PUBLISHABLE_KEY` in `frontend/.env`.
- **CORS errors in the browser console** → make sure `CLIENT_URL` in `backend/.env` exactly matches the URL the frontend is actually served from.
- **Analysis fails immediately** → check `AI_PROVIDER` and the matching API key are set correctly in `backend/.env`, and that the backend container/process was restarted after editing `.env`.
- **Docker frontend shows old Clerk key after you changed it** → rebuild with `docker compose up --build`; changing `.env` alone isn't enough because Vite bakes the value in at build time.
- **Mongo connection refused** → if running outside Docker, make sure `MONGO_URI` points to a reachable Mongo (local `mongod` or Atlas), not the Docker service name `mongo`.

---

## 12. What's intentionally NOT included

- Payment/billing — add if needed.
- Team/org sharing of projects — everything is currently scoped to a single Clerk user.
- Rate limiting per-user for AI calls beyond the basic global `express-rate-limit` — add if you expect abuse.

Built as a reference full-stack MERN + Clerk + AI + Docker scaffold — extend freely.
