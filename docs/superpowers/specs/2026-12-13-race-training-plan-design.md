# Race training plan (replaces free-form workout log)

Status: approved by user in conversation (2026-12-13).

## Intent
User is running the BAAC 60th Anniversary Run, 10.5 km, Sunday 7 Feb 2027. They have an 8-week plan
(`ตารางซ้อมวิ่ง 10.5 กม. 8 สัปดาห์.xlsx`, 25 sessions, 13 Dec 2026 – 7 Feb 2027). The fitness page should
show that plan: what to run today, what is next, and how far along they are.

## Goals
- Plan stored in the database, seeded from the xlsx (date, session text, week, done, note).
- Fitness page: race card (name, distance, date, days-to-go), progress (done X/25), sessions grouped by week,
  today and next session highlighted.
- Per session: a done toggle and a short note (approach 1 chosen: tick + note only, no actual distance/time).
- Session text parsed into kind + target (minutes or km) for display; race day flagged.

## Non-goals / anti-goals
- No actual-result entry (km/min) and no pace tracking.
- No multi-plan or plan editing UI. No race price / race-pack info.
- Do not delete existing `Workout` rows or table.

## Removed
Free-form log UI, activity heatmap, activity progress, monthly summary page (`/fitness/summary`) and nav links to it.
Existing `Workout` table and its data stay in the database, unused.

## Approaches considered
1. DB table `TrainingSession` seeded from xlsx, UI reads/writes it (chosen: matches existing Prisma/server-action pattern, survives across devices).
2. Hard-coded plan in code + completion state in DB (rejected: two sources of truth).
3. Client-only localStorage (rejected: app already persists in DB, loses data across devices).

## Decisions / assumptions
- Years: 2026 for Dec, 2027 for Jan–Feb (confirmed by race date 7 Feb 2570 BE).
- Dates stored as `@db.Date`; "today" via Bangkok date helper already in `lib/thai-date`.
- Server actions re-validate access and input like `features/fitness/actions.ts`.
- Follow AGENTS.md: read `node_modules/next/dist/docs/` before writing Next code.
