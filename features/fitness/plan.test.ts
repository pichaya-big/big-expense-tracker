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

const sessions: TrainingSession[] = PLAN.map((p, i) => ({ ...p, id: i + 1, done: false, note: "" }));

test("PLAN has 25 sessions from 2026-12-13 week 0 to race day week 8, dates ascending", () => {
  assert.equal(PLAN.length, 25);
  assert.deepEqual(PLAN[0], { date: "2026-12-13", title: "วิ่งเบา 20 นาที", kind: "easy", week: 0 });
  const last = PLAN[24];
  assert.equal(last.date, "2027-02-07");
  assert.equal(last.kind, "race");
  assert.equal(last.week, 8);
  for (let i = 1; i < PLAN.length; i++) assert.ok(PLAN[i].date > PLAN[i - 1].date);
});

test("PLAN last date equals RACE.date, one race session, 2027-01-31 is long 9 km", () => {
  assert.equal(PLAN[24].date, RACE.date);
  assert.equal(PLAN.filter((p) => p.kind === "race").length, 1);
  const jan31 = PLAN.find((p) => p.date === "2027-01-31");
  assert.equal(jan31?.title, "วิ่งยาว 9 กม.");
  assert.equal(jan31?.kind, "long");
  assert.equal(PLAN.find((p) => p.date === "2027-02-02")?.title, "วิ่งเบา 3–4 กม.");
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
