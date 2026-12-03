# Clientflow

Clientflow is a client onboarding and relationship workspace built for Hypelab Media.

**Live demo:** [Add the deployed demo URL](#)

## Features

- Database-backed dashboard with client KPIs, monthly revenue, lifecycle status, onboarding progress, and performance rankings.
- Searchable and filterable client directory with client creation.
- Client profiles with onboarding and offboarding checklists, activity timelines, and performance charts.
- Team workspace overview.
- Responsive sidebar navigation, loading skeletons, empty states, and toast notifications.
- Persistent light and dark mode.
- Prototype banner identifying the Hypelab Media build.

## Tech stack

- Next.js 14 App Router and React 18
- TypeScript and Tailwind CSS
- shadcn/ui-style component primitives
- tRPC and Zod
- Drizzle ORM and Neon Postgres using the Neon serverless HTTP driver
- Recharts

## Setup

Requirements: Node.js 18.17 or newer and a Neon Postgres database.

1. Clone the repository and enter the project directory:

   ```sh
   git clone <repository-url>
   cd client-onboard
   ```

2. Install dependencies:

   ```sh
   npm install
   ```

3. Copy the example environment file to `.env.local`:

   ```sh
   cp .env.example .env.local
   ```

   In PowerShell, use:

   ```powershell
   Copy-Item .env.example .env.local
   ```

4. Add your Neon Postgres connection string as `DATABASE_URL` in `.env.local`. Keep this secret file out of source control.
5. Push the Drizzle schema to your database:

   ```sh
   npm run db:push
   ```

6. Seed sample workspace data:

   ```sh
   npm run db:seed
   ```

   **Warning:** `db:seed` clears existing rows from the application tables before inserting sample data. Do not run it on a database with data you need to keep.

7. Start the development server:

   ```sh
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000). The root route redirects to `/dashboard`.

To add the six dashboard sample clients without clearing existing data, use `npm run db:seed:samples`. Other available database commands are `npm run db:studio`, `npm run db:generate`, and `npm run db:migrate`.

## Screenshots

Add current application screenshots to `docs/screenshots/` and link them here:

- Dashboard
- Client directory
- Client profile and checklists
- Dark mode

## Deploy to Vercel

1. Push the project to a Git provider supported by Vercel.
2. In Vercel, choose **Add New → Project**, import the repository, and keep the detected Next.js framework settings.
3. Add `DATABASE_URL` to the project’s Environment Variables for the environments you intend to deploy (Production, Preview, and/or Development). Use the appropriate Neon connection string and keep it private.
4. Before deploying, ensure the production database schema is current by running `npm run db:push` locally with the production `DATABASE_URL`, or apply your generated Drizzle migrations with `npm run db:migrate`.
5. Deploy the project. Vercel uses the configured Next.js build; no custom output directory is required.
6. Open the deployed URL and verify `/dashboard`, `/clients`, and a client profile. Redeploy after changing Vercel environment variables.

Do not run `npm run db:seed` against a production database unless you intend to delete its existing application data.

## Routes

- `/dashboard` — database-backed analytics and recent clients
- `/clients` — searchable, filterable client directory
- `/clients/[id]` — client overview, checklists, activity, and performance
- `/team` — workspace team overview

## Project structure

- `src/app/(workspace)/` — workspace layout and routes
- `src/components/` — application UI and reusable components
- `src/components/ui/` — shadcn/ui-style primitives
- `src/server/` — tRPC routers and App Router handler
- `src/db/` — Drizzle schema, Neon connection, and seed scripts
- `drizzle.config.ts` — Drizzle configuration (loads `.env.local`)
