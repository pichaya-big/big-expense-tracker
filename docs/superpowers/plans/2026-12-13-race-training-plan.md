# Race Training Plan Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the free-form workout log on `/fitness` with the 25-session BAAC 10.5 km training plan (tick done + note per session).

**Architecture:** A `TrainingSession` Prisma table, filled from a typed constant (`PLAN`) the first time the page loads with an empty table (one source of truth, no manual seed step). Pure helpers in `features/fitness/plan.ts` (tested with `node:test` through `tsx`, no new dependency). Two server actions (toggle done, save note) follow the existing validate-then-return-fresh-list pattern. The old log, heatmap, progress and monthly summary UI are deleted; the `Workout` table and its rows stay.

**Tech Stack:** Next.js 16 (app router, server actions), React 19, Prisma 7 + Postgres, Tailwind 4, tsx.

**Spec:** `docs/superpowers/specs/2026-12-13-race-training-plan-design.md`

## Global Constraints

- AGENTS.md: this Next.js has breaking changes. Before writing page/action code skim `node_modules/next/dist/docs/01-app/` (server actions, caching/Suspense) and mirror the existing `app/(app)/fitness/page.tsx` + `features/fitness/actions.ts` patterns.
- Dates are `"YYYY-MM-DD"` strings in app code, `@db.Date` in DB; "today" is `todayBangkokIso()` from `@/lib/thai-date`.
- Race: `BAAC 60th Anniversary Run`, 10.5 km, `2027-02-07`. Plan runs `2026-12-13` to `2027-02-07`, 25 sessions, weeks `0` (the start day) and `1..8`.
- UI copy is Thai; code comments in this feature are Thai (match existing files). Use existing `Card`, `CardHeader`, `Icon`, `Button`, `ProgressBar` from `components/ui`.
- Do not drop or alter the `Workout` table or its migrations. Commits end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Review Focus

- Today is before the first session (e.g. 2026-12-10): no "today" session, "next" is 13 Dec, countdown still correct.
- Today is a rest day between sessions (e.g. Mon 14 Dec): no "today" card, next session shown.
- Today is after race day: countdown shows race finished (not a negative number), progress still renders.
- Ticking a future session must be rejected server-side; unticking a past one allowed.
- Note over 200 chars, non-string note, or unknown/non-integer id rejected; DB not configured shows the plan read-only with a notice instead of crashing.
- Two page loads racing the first seed must not duplicate rows (unique date + `skipDuplicates`).

---

### Task 1: Plan data and pure helpers

**Files:**
- Create: `features/fitness/plan.ts`
- Test: `features/fitness/plan.test.ts`
- Modify: `package.json` (add script `"test": "tsx --test"`)

**Interfaces:**
- Produces (all exported from `plan.ts`):
  - `type SessionKind = "easy" | "long" | "race"`
  - `interface PlanSession { date: string; title: string; kind: SessionKind; week: number }`
  - `interface TrainingSession extends PlanSession { id: number; done: boolean; note: string }`
  - `const RACE = { name: "BAAC 60th Anniversary Run", distanceKm: 10.5, date: "2027-02-07" } as const`
  - `const PLAN: readonly PlanSession[]` — the 25 rows of the xlsx, in order. `title` is the xlsx "ซ้อมอะไร" text verbatim (e.g. `วิ่งเบา 3–4 กม.` keeps the en dash). `kind`: `วิ่งเบา…`→easy, `วิ่งยาว…`→long, `วันแข่ง…`→race. `week`: xlsx "สัปดาห์" with `เริ่ม`→0. Years: Dec 2026, Jan–Feb 2027.
  - `const MAX_NOTE_LENGTH = 200`
  - `daysUntil(date: string, today: string): number` — whole days, negative if past.
  - `progressOf(sessions: readonly TrainingSession[]): { done: number; total: number }`
  - `pickFocus(sessions: readonly TrainingSession[], today: string): { today: TrainingSession | null; next: TrainingSession | null }` — `today` is the session dated today; `next` is the first session dated strictly after today; both null-safe.
  - `groupByWeek(sessions: readonly TrainingSession[]): { week: number; sessions: TrainingSession[] }[]` ascending by week, sessions ascending by date.

- [ ] **Step 1: Write the failing tests** in `plan.test.ts` (`import { test } from "node:test"; import assert from "node:assert/strict"`):
  - `PLAN has 25 sessions, first 2026-12-13 "วิ่งเบา 20 นาที" week 0, last 2027-02-07 kind race week 8, dates strictly ascending`
  - `PLAN last date equals RACE.date; exactly one race session; 2027-01-31 is "วิ่งยาว 9 กม." long`
  - `daysUntil("2027-02-07","2026-12-13") === 56`, `daysUntil(RACE.date, RACE.date) === 0`, `daysUntil("2027-02-07","2027-02-09") === -2`
  - `progressOf` counts done (build a small fixture list: 3 sessions, 1 done → `{done:1,total:3}`)
  - `pickFocus`: today `2026-12-10` → `{today:null,next:` 13 Dec`}`; today `2026-12-14` (rest day) → today null, next 15 Dec; today `2026-12-15` → today is 15 Dec, next 17 Dec; today `2027-02-08` → both null
  - `groupByWeek` returns 9 groups (weeks 0–8) with week 0 holding 1 session and week 8 holding 3
  Fixtures for `pickFocus`/`groupByWeek` come from `PLAN.map((p,i)=>({...p,id:i+1,done:false,note:""}))`.

- [ ] **Step 2: Run `npm test -- features/fitness/plan.test.ts`**. Expected: FAIL (module `./plan` not found).

- [ ] **Step 3: Implement `plan.ts`** with the signatures above. `daysUntil` via UTC midnight difference (`Date.parse(\`${d}T00:00:00Z\`)`), no `shiftIsoDate` needed.

- [ ] **Step 4: Run `npm test -- features/fitness/plan.test.ts`**. Expected: all PASS.

- [ ] **Step 5: Commit** `feat(fitness): add race training plan data and helpers` (files: `plan.ts`, `plan.test.ts`, `package.json`).

---

### Task 2: Database table, queries and actions

**Files:**
- Modify: `prisma/schema.prisma`, `prisma/enable-rls.sql`
- Create: `prisma/migrations/20261213120000_add_training_sessions/migration.sql`
- Rewrite: `features/fitness/queries.ts`, `features/fitness/actions.ts`

**Interfaces:**
- Consumes: Task 1 `PLAN`, `TrainingSession`, `MAX_NOTE_LENGTH`.
- Produces:
  - `queries.ts`: `loadPlan(): Promise<TrainingSession[]>` — ensures the table is seeded, returns all rows ascending by date.
  - `actions.ts` (`"use server"`): `setSessionDone(id: number, done: boolean): Promise<TrainingSession[]>` and `setSessionNote(id: number, note: string): Promise<TrainingSession[]>`; each returns the fresh full list.

- [ ] **Step 1: Schema.** Add `model TrainingSession { id Int @id @default(autoincrement()); date DateTime @unique @db.Date; title String; kind String; week Int; done Boolean @default(false); note String @default(""); updatedAt DateTime @updatedAt }` with a Thai comment (plan seeded from `features/fitness/plan.ts`). Change the `Workout` comment to say it is no longer used by the app but kept for existing data. Add `ALTER TABLE "TrainingSession" ENABLE ROW LEVEL SECURITY;` to `enable-rls.sql`.
- [ ] **Step 2: Migration SQL** hand-written to match `20261211120000_add_workouts` style (CreateTable + unique index `TrainingSession_date_key` on `date`; `updatedAt` is `TIMESTAMP(3) NOT NULL`). Run `npx prisma generate`; expected: success. If `DIRECT_URL`/`DATABASE_URL` is set run `npm run db:deploy`, otherwise say in the report that it was not applied.
- [ ] **Step 3: `loadPlan`** — `count()`; if 0, `createMany({ data: PLAN mapped to {date: new Date(\`${date}T00:00:00Z\`), title, kind, week}, skipDuplicates: true })`; then `findMany({ orderBy: { date: "asc" } })` mapped to `TrainingSession` using `toIsoDate`. Delete `loadWorkouts`.
- [ ] **Step 4: Actions.** Keep the `assertAccess()` and `integer()` helpers' behavior from the old file (copy, don't import). `setSessionDone`: validate id integer ≥ 1, `done` boolean; load the row, throw `Not found` if missing; if `done === true` and `row.date > todayBangkokIso()` throw `Future session`; update; return `loadPlan()`. `setSessionNote`: id as above, `note` string with `trim().length <= MAX_NOTE_LENGTH` else `Invalid note`; store trimmed.
- [ ] **Step 5: Verify** `npx tsc --noEmit` — expect errors only from files Task 3/4 will replace (old `fitness-view` etc. importing removed exports); none from `queries.ts`/`actions.ts`.
- [ ] **Step 6: Commit** `feat(fitness): store training sessions in database` (schema, migration, rls sql, queries, actions). Old UI is broken until Task 3, so do Tasks 2–4 on one branch and don't push in between.

---

### Task 3: Plan page UI

**Files:**
- Rewrite: `app/(app)/fitness/page.tsx` (keep the Suspense/skeleton structure; load via `loadPlan` when `isDatabaseConfigured()`, otherwise fall back to `PLAN` mapped with `id = index + 1, done = false, note = ""`)
- Rewrite: `features/fitness/components/fitness-view.tsx` → renders the sections below
- Create: `features/fitness/components/race-card.tsx`, `features/fitness/components/session-list.tsx`

**Interfaces:**
- Consumes: Task 1 helpers and `RACE`; Task 2 actions and `loadPlan`.
- Produces: `FitnessView({ initialSessions, persist }: { initialSessions: TrainingSession[]; persist: boolean })`; `RaceCard({ sessions, today })`; `SessionList({ sessions, today, persist, pending, onToggle(id, done), onNote(id, note) })`.

- [ ] **Step 1: `RaceCard`** shows `RACE.name`, "10.5 กม.", `formatThaiLongDate(RACE.date)`, countdown text `เหลืออีก N วัน` (N from `daysUntil`; `วันนี้วันแข่ง!` when 0; `จบการแข่งขันแล้ว` when negative), and a `ProgressBar` with `done/total` and label `ซ้อมแล้ว X จาก 25 ครั้ง`.
- [ ] **Step 2: `SessionList`** groups with `groupByWeek`; heading `เริ่มต้น` for week 0, `สัปดาห์ที่ N` otherwise. Each row: checkbox-style button (`role="checkbox"`, `aria-checked`, disabled when `!persist || pending` or session date is after `today`), Thai short date, title, race row with a distinct icon, and an inline note input (`maxLength={MAX_NOTE_LENGTH}`) that saves on blur only when changed. Highlight the `pickFocus` today row (primary border, badge `วันนี้`) and the next row (badge `ถัดไป`). Done rows get strikethrough title.
- [ ] **Step 3: `FitnessView`** keeps `sessions` in state, wires `onToggle`/`onNote` through `useTransition` to the two actions, replacing state with the returned list; on error shows `role="alert"` text `บันทึกไม่สำเร็จ ลองอีกครั้ง`. Keep the existing `!persist` warning banner, reworded: `ยังไม่ได้ตั้งค่าฐานข้อมูล จึงยังติ๊กหรือบันทึกไม่ได้`. Header: h1 `แผนซ้อมวิ่ง`, subtitle `ตามตารางซ้อม 8 สัปดาห์ ก่อนวันแข่ง`.
- [ ] **Step 4: Update the skeleton** in `page.tsx` to a card-height block plus list blocks (same classes as the existing skeleton).
- [ ] **Step 5: Verify** `npx tsc --noEmit` (clean apart from Task 4 leftovers) and `npm run lint` on the touched files.
- [ ] **Step 6: Commit** `feat(fitness): show race training plan page`.

---

### Task 4: Remove the old log UI and navigation

**Files:**
- Delete: `app/(app)/fitness/summary/page.tsx`, `features/fitness/components/activity-heatmap.tsx`, `activity-progress.tsx`, `monthly-summary.tsx`, `features/fitness/model.ts`
- Modify: `components/layout/nav-items.ts` (fitness section keeps one item: `{ href: "/fitness", label: "แผนซ้อมวิ่ง", shortLabel: "แผนซ้อม", icon: "directions_run", exact: true }`; remove the summary item)
- Modify: `README.md` / `README.big-tracker.md` only if they mention the removed pages (grep first; skip otherwise)

- [ ] **Step 1:** `git rm` the files above. Before deleting `model.ts`, grep for importers of `@/features/fitness/model` (`shiftIsoDate`-based `weekStartOf` etc.); expected importers are only the deleted files. If anything else imports it, stop and report.
- [ ] **Step 2: Edit `nav-items.ts`.** Confirm nothing else renders a link to `/fitness/summary` (`grep -rn "fitness/summary" app components features`).
- [ ] **Step 3: Verify** `npx tsc --noEmit` clean, `npm run lint` clean, `npm test` passes, `npm run build` succeeds (needs no DB at build; if it fails for DB reasons unrelated to this change, say so).
- [ ] **Step 4: Commit** `refactor(fitness): remove free-form workout log, heatmap and monthly summary`.

---

### Task 5: Run it and check in the browser

**Files:** none (verification only; fix anything found in the owning task's files and commit separately).

- [ ] **Step 1:** Start with `npm run dev` (use the `run` skill if available), open `/fitness`. Expect: race card with 56 days to go on 13 Dec 2026 (or the real current count), progress `0 จาก 25`, 9 week groups, 13 Dec marked `วันนี้` if today is that date.
- [ ] **Step 2:** If a DB is configured: tick today's session, add a note, reload; both persist. Future sessions' checkboxes are disabled. Without a DB: banner shows and controls are disabled.
- [ ] **Step 3:** Check `/fitness/summary` now 404s and the nav shows one fitness item on desktop and mobile widths.
- [ ] **Step 4:** Report exactly what was and was not verified (DB migration applied or not, browser checked or not).

---

## Self-review notes

- Spec coverage: plan in DB + seeded (T1–2), race card/progress/countdown (T3), per-session tick + note (T2–3), today/next highlight (T1 `pickFocus`, T3), removals and `Workout` retained (T2, T4).
- Call made beyond the spec: sessions store `title` + `kind` + `week` only; minute/km targets stay inside `title` text rather than separate columns (nothing uses them numerically). Ticking future sessions is rejected.
