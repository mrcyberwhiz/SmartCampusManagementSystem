# Smart Campus Management System

## Overview

A full-stack Smart Campus Management System built with React + Vite frontend, Express 5 backend, and PostgreSQL database.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite, TailwindCSS, shadcn/ui, Recharts, date-fns, lucide-react
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Features

- **Dashboard** — Real-time stats (students, facilities, bookings, events, occupancy rate), alerts & notifications
- **Facilities** — Manage campus rooms/buildings with type, capacity, status, amenities
- **Bookings** — Request and approve/reject room bookings with status management
- **Events** — Campus event scheduling with categories (academic, sports, cultural, social)
- **Announcements** — Campus-wide notices with priority levels and audience targeting
- **Directory** — Campus user management (students, faculty, staff, admin)

## Structure

```text
artifacts/campus/          # React + Vite frontend (served at /)
artifacts/api-server/      # Express 5 API server (served at /api)
lib/
  api-spec/openapi.yaml    # OpenAPI 3.1 spec (source of truth)
  api-client-react/        # Generated React Query hooks
  api-zod/                 # Generated Zod schemas
  db/src/schema/           # Drizzle schema
    facilities.ts
    bookings.ts
    events.ts
    announcements.ts
    users.ts
```

## API Routes

- `GET /api/dashboard/stats` — Campus overview statistics
- `GET /api/dashboard/alerts` — Recent alerts and notifications
- `GET/POST /api/facilities` — Facility CRUD
- `GET/POST /api/bookings` — Booking management
- `PATCH /api/bookings/:id` — Update booking status (approve/reject/cancel)
- `GET/POST /api/events` — Event management
- `GET/POST /api/announcements` — Announcement management
- `GET/POST /api/users` — Campus user directory

## Development

- Frontend dev server: `pnpm --filter @workspace/campus run dev`
- API server: `pnpm --filter @workspace/api-server run dev`
- DB schema push: `pnpm --filter @workspace/db run push`
- API codegen: `pnpm --filter @workspace/api-spec run codegen`
