# FoodSave Hostel

A functional full-stack MVP for hostel food demand, attendance, waste tracking and sustainability analytics.

## Stack
Next.js + TypeScript + React + Prisma + SQLite (local demo) + Recharts. The Prisma schema is designed to migrate to PostgreSQL by changing the datasource provider and DATABASE_URL.

## Run locally
1. Install Node.js 20+.
2. `npm install`
3. Copy `.env.example` to `.env`.
4. `npx prisma generate`
5. `npm run db:push`
6. `npm run db:seed`
7. `npm run dev`
8. Open `http://localhost:3000`.

## Demo roles
Use the role selector in the sidebar to preview Student, Mess Staff and Admin experiences. Demo users are also seeded: `admin@foodsave.local`, `staff@foodsave.local`, and `student1@foodsave.local`.

## Core API
`GET /api/dashboard` returns preparation and waste data. Extend with `/api/attendance`, `/api/menus`, `/api/waste`, `/api/notifications`, and `/api/reports` using the Prisma models provided.

## Production hardening
Add secure session authentication, PostgreSQL, object storage for photos, Firebase Cloud Messaging, server-side authorization middleware, rate limiting, audit logging, and a background job for scheduled reminders before production use.
"# Food-management-System" 
