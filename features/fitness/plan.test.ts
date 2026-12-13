import { test } from "node:test";
import assert from "node:assert/strict";
import {
  PLAN,
  RACE,
  daysUntil,
  groupByWeek,
  pickFocus,
  progressOf,
  type TrainingSession,
} from "./plan";

const sessions: TrainingSession[] = PLAN.map((p, i) => ({ ...p, id: i + 1, done: false, photo: null }));

test("PLAN starts 2026-12-13 week 0 and ends on race day week 8, dates ascending", () => {
  assert.equal(PLAN.length, 32);
  assert.equal(PLAN[0].date, "2026-12-13");
  assert.equal(PLAN[0].kind, "easy");
  assert.equal(PLAN[0].week, 0);
  const last = PLAN[PLAN.length - 1];
  assert.equal(last.date, RACE.date);
  assert.equal(last.kind, "race");
  assert.equal(last.week, 8);
  for (let i = 1; i < PLAN.length; i++) assert.ok(PLAN[i].date > PLAN[i - 1].date);
});

test("PLAN has one test, one race, seven long runs; weeks 1-7 have 4 runs each", () => {
  const count = (k: string) => PLAN.filter((p) => p.kind === k).length;
  assert.equal(count("race"), 1);
  assert.equal(count("test"), 1);
  assert.equal(count("long"), 7);
  assert.equal(PLAN.find((p) => p.kind === "test")?.date, "2026-12-17");
  for (let w = 1; w <= 7; w++) assert.equal(PLAN.filter((p) => p.week === w).length, 4, `week ${w}`);
});

test("PLAN long runs grow 5 to 10 km then drop to 8 km the week before the taper", () => {
  const longs = PLAN.filter((p) => p.kind === "long").map((p) => p.title.match(/(\d+) กม\./)?.[1]);
  assert.deepEqual(longs, ["5", "6", "7", "8", "9", "10", "8"]);
});

test("PLAN has quality sessions on Thursdays of weeks 2-7", () => {
  const quality = PLAN.filter((p) => p.kind === "quality");
  assert.equal(quality.length, 6);
  for (const q of quality) assert.equal(new Date(`${q.date}T00:00:00Z`).getUTCDay(), 4);
});

test("daysUntil counts whole days, negative when past", () => {
  assert.equal(daysUntil("2027-02-07", "2026-12-13"), 56);
  assert.equal(daysUntil(RACE.date, RACE.date), 0);
  assert.equal(daysUntil("2027-02-07", "2027-02-09"), -2);
});

test("progressOf counts done sessions", () => {
  const list = sessions.slice(0, 3).map((s, i) => ({ ...s, done: i === 0 }));
  assert.deepEqual(progressOf(list), { done: 1, total: 3 });
});

test("pickFocus before the plan starts has no today and next is the first session", () => {
  const f = pickFocus(sessions, "2026-12-10");
  assert.equal(f.today, null);
  assert.equal(f.next?.date, "2026-12-13");
});

test("pickFocus on a rest day has no today and next is the following session", () => {
  const f = pickFocus(sessions, "2026-12-14");
  assert.equal(f.today, null);
  assert.equal(f.next?.date, "2026-12-15");
});

test("pickFocus on a session day returns it as today and the following as next", () => {
  const f = pickFocus(sessions, "2026-12-15");
  assert.equal(f.today?.date, "2026-12-15");
  assert.equal(f.next?.date, "2026-12-17");
});

test("pickFocus after race day has neither", () => {
  assert.deepEqual(pickFocus(sessions, "2027-02-08"), { today: null, next: null });
});

test("groupByWeek returns weeks 0 to 8 with 1 session in week 0 and 3 in week 8", () => {
  const groups = groupByWeek(sessions);
  assert.equal(groups.length, 9);
  assert.equal(groups[0].week, 0);
  assert.equal(groups[0].sessions.length, 1);
  assert.equal(groups[8].week, 8);
  assert.equal(groups[8].sessions.length, 3);
});
