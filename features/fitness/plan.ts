/** แผนซ้อมวิ่ง BAAC 60th Anniversary Run 10.5 กม. และฟังก์ชันคำนวณ (ไฟล์นี้ไม่ใช่ "use server") */

export type SessionKind = "easy" | "long" | "race";

export interface PlanSession {
  /** วันที่ในรูป "YYYY-MM-DD" */
  date: string;
  /** ข้อความตามตารางซ้อม เช่น "วิ่งเบา 25 นาที" */
  title: string;
  kind: SessionKind;
  /** 0 = วันเริ่มต้น, 1-8 = สัปดาห์ที่ */
  week: number;
}

export interface TrainingSession extends PlanSession {
  id: number;
  done: boolean;
  note: string;
}

export const RACE = {
  name: "BAAC 60th Anniversary Run",
  distanceKm: 10.5,
  date: "2027-02-07",
} as const;

export const MAX_NOTE_LENGTH = 200;

function session(date: string, title: string, week: number): PlanSession {
  const kind: SessionKind = title.startsWith("วันแข่ง") ? "race" : title.startsWith("วิ่งยาว") ? "long" : "easy";
  return { date, title, kind, week };
}

export const PLAN: readonly PlanSession[] = [
  session("2026-12-13", "วิ่งเบา 20 นาที", 0),
  session("2026-12-15", "วิ่งเบา 25 นาที", 1),
  session("2026-12-17", "วิ่งเบา 25 นาที", 1),
  session("2026-12-20", "วิ่งยาว 4 กม.", 1),
  session("2026-12-22", "วิ่งเบา 25 นาที", 2),
  session("2026-12-24", "วิ่งเบา 25 นาที", 2),
  session("2026-12-27", "วิ่งยาว 5 กม.", 2),
  session("2026-12-29", "วิ่งเบา 30 นาที", 3),
  session("2026-12-31", "วิ่งเบา 30 นาที", 3),
  session("2027-01-03", "วิ่งยาว 6 กม.", 3),
  session("2027-01-05", "วิ่งเบา 30 นาที", 4),
  session("2027-01-07", "วิ่งเบา 30 นาที", 4),
  session("2027-01-10", "วิ่งยาว 6 กม.", 4),
  session("2027-01-12", "วิ่งเบา 30 นาที", 5),
  session("2027-01-14", "วิ่งเบา 30 นาที", 5),
  session("2027-01-17", "วิ่งยาว 7 กม.", 5),
  session("2027-01-19", "วิ่งเบา 30 นาที", 6),
  session("2027-01-21", "วิ่งเบา 30 นาที", 6),
  session("2027-01-24", "วิ่งยาว 8 กม.", 6),
  session("2027-01-26", "วิ่งเบา 30 นาที", 7),
  session("2027-01-28", "วิ่งเบา 30 นาที", 7),
  session("2027-01-31", "วิ่งยาว 9 กม.", 7),
  session("2027-02-02", "วิ่งเบา 3–4 กม.", 8),
  session("2027-02-04", "วิ่งเบา 20 นาที", 8),
  session("2027-02-07", "วันแข่ง 10.5 กม.", 8),
];

/** จำนวนวันจาก `today` ถึง `date` (ติดลบถ้าเลยมาแล้ว) */
export function daysUntil(date: string, today: string): number {
  const ms = Date.parse(`${date}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

export function progressOf(sessions: readonly TrainingSession[]): { done: number; total: number } {
  return { done: sessions.filter((s) => s.done).length, total: sessions.length };
}

/** รายการซ้อมของวันนี้ (ถ้ามี) และรายการแรกที่อยู่หลังวันนี้ */
export function pickFocus(
  sessions: readonly TrainingSession[],
  today: string,
): { today: TrainingSession | null; next: TrainingSession | null } {
  return {
    today: sessions.find((s) => s.date === today) ?? null,
    next: sessions.find((s) => s.date > today) ?? null,
  };
}

export function groupByWeek(
  sessions: readonly TrainingSession[],
): { week: number; sessions: TrainingSession[] }[] {
  const byWeek = new Map<number, TrainingSession[]>();
  for (const s of [...sessions].sort((a, b) => a.date.localeCompare(b.date))) {
    const list = byWeek.get(s.week) ?? [];
    list.push(s);
    byWeek.set(s.week, list);
  }
  return [...byWeek.entries()].sort(([a], [b]) => a - b).map(([week, list]) => ({ week, sessions: list }));
}
