# Clientflow

A client onboarding workspace built with the Next.js 14 App Router, TypeScript, Tailwind CSS, shadcn/ui-style components, tRPC, Drizzle ORM, Neon Postgres, and Recharts.

## Getting started

Use Node.js 18.17 or newer.

```powershell
npm install
Copy-Item .env.example .env.local
```

Set `DATABASE_URL` in `.env.local` to your Neon Postgres connection string. Push the schema to Neon, then seed it with sample workspace data:

```powershell
npm run db:push
npm run db:seed
npm run dev
```

**Warning:** `npm run db:seed` deletes all existing rows from the application tables (`performance_metrics`, `activities`, `onboarding_tasks`, `clients`, and `team_members`) before inserting 25 sample clients, six team members, onboarding tasks, activities, and six months of performance metrics per client. Do not run it against a database containing data you need to keep.

Use `npm run db:seed:samples` to add six sample dashboard clients without deleting existing data. The dashboard reads its client counts, status totals, onboarding progress, client growth, and recent activity from the database, so its metrics stay aligned with the Clients page.

Open [http://localhost:3000](http://localhost:3000). The root route redirects to `/dashboard`.

The dashboard, client list, client details, and team screens include sample workspace data so the UI can be explored immediately. The tRPC `clients.list` procedure reads persisted client records from Neon once `DATABASE_URL` is configured.

Alternatively, create versioned migrations with `npm run db:generate` and apply them with `npm run db:migrate`. Use `npm run db:studio` to inspect the configured database.

## tRPC API

- `clients.list` - optionally filter by `search` and `status`
- `clients.getById`, `clients.create`, and `clients.updateStatus`
- `tasks.toggle` and `tasks.add`
- `analytics.summary`, `analytics.revenueByMonth`, `analytics.clientsByStatus`, and `analytics.onboardingCompletionRate`

All procedure inputs are validated with Zod. The onboarding completion rate is calculated from completed tasks belonging to clients currently in onboarding.

## Routes

- `/dashboard` - onboarding overview, growth chart, activity, and recent clients
- `/clients` - searchable and filterable client list
- `/clients/[id]` - client overview, onboarding and offboarding checklists, activity timeline, and performance charts
- `/team` - workspace membership overview

## Project structure

- `src/app/(workspace)/` - sidebar layout and workspace pages
- `src/components/ui/` - reusable shadcn/ui-style primitives
- `src/server/` - tRPC router and App Router handler
- `src/db/` - Drizzle schema and Neon database connection
- `drizzle.config.ts` - migration generation configuration
