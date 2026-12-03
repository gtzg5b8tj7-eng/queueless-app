# QueueLess

A Next.js + Neon Postgres prototype for community-reported wait times.

## Features
- Browse demo locations and filter by category.
- Submit wait-time reports.
- See the average of reports from the last 45 minutes.
- Sort by shortest or longest estimated wait.
- Reports are stored in Neon Postgres.

## 1. Create the Neon database
1. Create a Neon project.
2. Copy its pooled connection string.
3. Copy `.env.example` to `.env.local`.
4. Put the connection string in `DATABASE_URL`.
5. In the Neon SQL Editor, run `db/schema.sql`.

Keep `DATABASE_URL` private. Do not prefix it with `NEXT_PUBLIC_`.

## 2. Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## 3. Deploy to Vercel
1. Push this folder to a GitHub repository.
2. Import the repository into Vercel.
3. Add `DATABASE_URL` under Project Settings → Environment Variables.
4. Deploy.

## Notes before public launch
This is a prototype. It does not yet include user accounts, rate limiting, report abuse controls, or location verification. The wait-time estimates are community reports, not verified business data. Add authentication and abuse protection before using it at scale.
