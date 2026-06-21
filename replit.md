# Tutorial LMS & Premium Portfolio

A monorepo containing two products: a full-stack Tutorial LMS with admin panel, and an animated developer portfolio with a live contact form.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/scripts run seed` — seed the DB with sample languages, courses, chapters, lessons, and quizzes
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: manual in routes (do NOT import `zod/v4` directly in api-server — esbuild cannot resolve it; use `@workspace/api-zod` for generated schemas or write manual validation)
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (ESM bundle)

## Where things live

- `lib/db/src/schema/` — all Drizzle table definitions (source of truth for DB schema)
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contract)
- `lib/api-zod/src/generated/` — generated Zod schemas (do not edit manually)
- `lib/api-client-react/src/generated/` — generated React Query hooks
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/lms/src/pages/admin/` — all admin CRUD pages
- `artifacts/portfolio/src/components/sections/` — portfolio sections (Hero, About, Projects, Skills, Contact)
- `scripts/src/seed.ts` — DB seed script

## Architecture decisions

- API server imports Drizzle via `@workspace/db` — never import pg/drizzle directly in routes.
- Do not use `zod/v4` import path in `api-server` source — esbuild can't resolve it. Use manual validation or the generated `@workspace/api-zod` schemas.
- Routes are not rewritten by the reverse proxy — services must handle their full base path (e.g. `/api/...`).
- Admin pages use TanStack Query mutations and invalidate relevant query keys on success.
- Portfolio contact form POSTs to `/api/contact` and stores messages in `contact_messages` table.

## Product

**Tutorial LMS** (`/lms`): Browse programming courses by language (Python, JavaScript, TypeScript). Admin panel at `/lms/admin` for managing languages, courses, chapters, lessons, and quizzes with full CRUD.

**Premium Portfolio** (`/`): Animated single-page portfolio for a Full-Stack Engineer. Contact form submits messages to the backend.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Run `pnpm --filter @workspace/db run push` after any schema change before starting the API server.
- Run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml` to regenerate hooks/schemas.
- `mockup-sandbox` workflow may fail — it is not required for LMS or Portfolio features.
- Template literals inside seed scripts: use plain strings instead of nested template literals to avoid syntax errors.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
