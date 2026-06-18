# Ecommerce CRM Monorepo

TurboRepo + npm workspaces monorepo with a NestJS API, a Next.js ecommerce shop, and a Next.js CRM app.

## Project Structure

```txt
ecommerce-crm-monorepo/
|-- apps/
|   |-- api/      # NestJS API + Prisma
|   |-- shop/     # Next.js ecommerce frontend
|   `-- crm/      # Next.js CRM frontend
|-- packages/     # Shared packages can be added here later
|-- Dockerfile.api
|-- Dockerfile.next
|-- docker-compose.yml
|-- turbo.json
|-- package.json
`-- package-lock.json
```

## Apps

| App | Tech | Port | URL |
| --- | --- | --- | --- |
| API | NestJS, Prisma, PostgreSQL | 4000 | http://localhost:4000 |
| Shop | Next.js, TypeScript, Tailwind CSS | 3000 | http://localhost:3000 |
| CRM | Next.js, TypeScript, Tailwind CSS | 3001 | http://localhost:3001 |

API health endpoint:

```txt
http://localhost:4000/health
```

Expected response:

```json
{
  "status": "ok",
  "app": "api"
}
```

## Requirements

- Node.js 22 or newer recommended
- npm 11.12.1
- Docker Desktop, if using Docker

This repo uses npm workspaces. Do not use pnpm or yarn for this project.

## Install Dependencies

From the repo root:

```bash
npm install
```

## Run Without Docker

Run all apps together with Turbo:

```bash
npm run dev
```

Run one app at a time:

```bash
npm run dev --workspace=api
npm run dev --workspace=shop
npm run dev --workspace=crm
```

Local URLs:

```txt
Shop:       http://localhost:3000
CRM:        http://localhost:3001
API:        http://localhost:4000
API health: http://localhost:4000/health
```

## Root Scripts

```bash
npm run dev        # Run dev across workspaces with Turbo
npm run build      # Build all apps
npm run lint       # Lint all apps
npm run test       # Run tests
npm run typecheck  # Type-check all apps
npm run start      # Run start across workspaces with Turbo
```

## Docker Setup

Docker setup includes:

- `postgres` using `postgres:16-alpine`
- `api` built from `Dockerfile.api`
- `shop` built from `Dockerfile.next`
- `crm` built from `Dockerfile.next`
- Named Postgres volume: `postgres_data`
- Healthchecks for Postgres, API, Shop, and CRM
- Prisma migration deploy on API container startup

### Docker Files

```txt
Dockerfile.api        # Production image for NestJS API
Dockerfile.next       # Production standalone image for shop/crm
docker-compose.yml    # Local production-like stack
.dockerignore         # Keeps build context clean
.env.docker.example   # Example Docker environment variables
```

### Run With Docker

Start all services:

```bash
npm run docker:up
```

This runs:

```bash
docker compose up -d --build
```

Check logs:

```bash
npm run docker:logs
```

Stop services:

```bash
npm run docker:down
```

Build images only:

```bash
npm run docker:build
```

Check container status:

```bash
docker compose ps
```

## Docker URLs

After `npm run docker:up`:

```txt
Shop:       http://localhost:3000
CRM:        http://localhost:3001
API:        http://localhost:4000
API health: http://localhost:4000/health
```

## Docker Environment Variables

Copy the example env file when you want to customize Docker values:

```bash
cp .env.docker.example .env.docker
```

On Windows PowerShell:

```powershell
Copy-Item .env.docker.example .env.docker
```

Then run Compose with:

```bash
docker compose --env-file .env.docker up -d --build
```

Important variables:

```txt
POSTGRES_DB
POSTGRES_USER
POSTGRES_PASSWORD

JWT_SECRET
JWT_REFRESH_SECRET

SHOP_SESSION_SECRET_KEY
CRM_SESSION_SECRET_KEY

GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
GOOGLE_CALLBACK_URL

CLOUD_NAME
CLOUD_API_KEY
CLOUD_API_SECRET
```

The default `change_me_*` and `local_docker_*` values are okay for local Docker testing only. Replace them for staging or production.

## Database And Prisma

The API uses Prisma with PostgreSQL.

Schema:

```txt
apps/api/prisma/schema.prisma
```

Migrations:

```txt
apps/api/prisma/migrations/
```

Common API database commands:

```bash
npm run db:generate --workspace=api
npm run db:migrate --workspace=api
npm run db:deploy --workspace=api
```

In Docker, migrations are deployed automatically when the API container starts:

```bash
npx prisma migrate deploy --schema apps/api/prisma/schema.prisma
```

## Production Notes

- Use real secrets in production. Do not keep `change_me_*` values.
- Use managed PostgreSQL or a properly backed-up Postgres service for production.
- Keep `DATABASE_URL`, JWT secrets, OAuth secrets, and Cloudinary secrets outside source control.
- The Next.js apps are built with standalone output in Docker mode.
- The API container runs migrations before starting the NestJS server.

## Useful Smoke Checks

```bash
curl http://localhost:4000/
curl http://localhost:4000/health
curl http://localhost:3000/
curl http://localhost:3001/
```

Expected API responses:

```json
{ "message": "Nest API is running" }
```

```json
{ "status": "ok", "app": "api" }
```