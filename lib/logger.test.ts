import { test } from "node:test";
import assert from "node:assert/strict";
import { createLogger, parseLevel } from "./logger";

function capture(level: Parameters<typeof createLogger>[0]) {
  const lines: string[] = [];
  return { lines, log: createLogger(level, (line) => lines.push(line)) };
}

test("parseLevel accepts known names case-insensitively and defaults to info", () => {
  assert.equal(parseLevel("DEBUG"), "debug");
  assert.equal(parseLevel(" warn "), "warn");
  assert.equal(parseLevel("silent"), "silent");
  assert.equal(parseLevel("nonsense"), "info");
  assert.equal(parseLevel(undefined), "info");
});

test("level info drops debug but keeps info, warn and error", () => {
  const { lines, log } = capture("info");
  log.debug("d");
  log.info("i");
  log.warn("w");
  log.error("e");
  assert.deepEqual(lines.map((l) => JSON.parse(l).msg), ["i", "w", "e"]);
});

test("level silent writes nothing and level debug writes everything", () => {
  const silent = capture("silent");
  silent.log.error("x");
  assert.equal(silent.lines.length, 0);
  const all = capture("debug");
  all.log.debug("a");
  all.log.error("b");
  assert.equal(all.lines.length, 2);
});

test("each line is one JSON object with level, msg, time and the extra fields", () => {
  const { lines, log } = capture("debug");
  log.warn("db missing", { databaseUrl: "missing" });
  const entry = JSON.parse(lines[0]);
  assert.equal(entry.level, "warn");
  assert.equal(entry.msg, "db missing");
  assert.equal(entry.databaseUrl, "missing");
  assert.ok(!Number.isNaN(Date.parse(entry.time)));
});

test("an Error in the fields is written as message and name, not as an empty object", () => {
  const { lines, log } = capture("debug");
  log.error("failed", { err: new TypeError("boom") });
  const entry = JSON.parse(lines[0]);
  assert.equal(entry.err.message, "boom");
  assert.equal(entry.err.name, "TypeError");
});
