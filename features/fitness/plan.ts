/** แผนซ้อมวิ่ง BAAC 60th Anniversary Run 10.5 กม. และฟังก์ชันคำนวณ (ไฟล์นี้ไม่ใช่ "use server") */

export type SessionKind = "easy" | "quality" | "long" | "test" | "race";

export interface PlanSession {
  /** วันที่ในรูป "YYYY-MM-DD" */
  date: string;
  /** ข้อความตามตารางซ้อม เช่น "วิ่งเบา 30 นาที (≈4 กม.)" */
  title: string;
  kind: SessionKind;
  /** 0 = วันเริ่มต้น, 1-8 = สัปดาห์ที่ */
  week: number;
}

export interface TrainingSession extends PlanSession {
  id: number;
  done: boolean;
  /** ชื่อไฟล์รูปแนบ (null = ยังไม่มีรูป) ใช้เป็นตัวกันแคชของ URL ด้วย */
  photo: string | null;
}

export const RACE = {
  name: "BAAC 60th Anniversary Run",
  distanceKm: 10.5,
  date: "2027-02-07",
  /** เป้าเบื้องต้นจากเพซวิ่งเบา 7:00/กม. ให้ปรับหลังผลทดสอบ 3 กม. */
  target: "เป้าเบื้องต้น 60–63 นาที",
} as const;

function kindOf(title: string): SessionKind {
  if (title.startsWith("วันแข่ง")) return "race";
  if (title.startsWith("วิ่งยาว")) return "long";
  if (title.startsWith("ทดสอบ")) return "test";
  if (title.startsWith("วิ่งเบา")) return "easy";
  return "quality";
}

function session(date: string, title: string, week: number): PlanSession {
  return { date, title, kind: kindOf(title), week };
}

// 4 วัน/สัปดาห์: อ. วิ่งเบา, พฤ. วิ่งเร็ว/เทมโป, ส. วิ่งเบาสั้น, อา. วิ่งยาว
// เพซเป็นค่าประมาณจากวิ่งเบา 7:00/กม. (วิ่งเร็ว ~5:20, เทมโป ~6:00) ให้ปรับหลังทดสอบ 3 กม. วันที่ 17 ธ.ค.
// วันวิ่งเร็วและเทมโปให้อุ่นเครื่อง 10 นาทีและเย็นลง 10 นาที
export const PLAN: readonly PlanSession[] = [
  session("2026-12-13", "วิ่งเบา 25 นาที (≈3.5 กม. เพซ 7:00)", 0),
  session("2026-12-15", "วิ่งเบา 30 นาที (≈4 กม.)", 1),
  session("2026-12-17", "ทดสอบ 3 กม. สุดแรง (อุ่น/เย็น 10 นาที)", 1),
  session("2026-12-19", "วิ่งเบา 20 นาที (≈3 กม.)", 1),
  session("2026-12-20", "วิ่งยาว 5 กม. (เพซ 7:15–7:30)", 1),
  session("2026-12-22", "วิ่งเบา 30 นาที (≈4 กม.)", 2),
  session("2026-12-24", "วิ่งเร็ว 5×400 ม. เพซ ~5:20 พัก 90 วิ", 2),
  session("2026-12-26", "วิ่งเบา 25 นาที (≈3.5 กม.)", 2),
  session("2026-12-27", "วิ่งยาว 6 กม. (เพซ 7:15–7:30)", 2),
  session("2026-12-29", "วิ่งเบา 35 นาที (≈5 กม.)", 3),
  session("2026-12-31", "วิ่งเทมโป 15 นาที เพซ ~6:00", 3),
  session("2027-01-02", "วิ่งเบา 25 นาที (≈3.5 กม.)", 3),
  session("2027-01-03", "วิ่งยาว 7 กม. (เพซ 7:15–7:30)", 3),
  session("2027-01-05", "วิ่งเบา 35 นาที (≈5 กม.)", 4),
  session("2027-01-07", "วิ่งเร็ว 5×600 ม. เพซ ~5:20 พัก 90 วิ", 4),
  session("2027-01-09", "วิ่งเบา 25 นาที (≈3.5 กม.)", 4),
  session("2027-01-10", "วิ่งยาว 8 กม. (เพซ 7:15–7:30)", 4),
  session("2027-01-12", "วิ่งเบา 35 นาที (≈5 กม.)", 5),
  session("2027-01-14", "วิ่งเทมโป 20 นาที เพซ ~6:00", 5),
  session("2027-01-16", "วิ่งเบา 25 นาที (≈3.5 กม.)", 5),
  session("2027-01-17", "วิ่งยาว 9 กม. (เพซ 7:15–7:30)", 5),
  session("2027-01-19", "วิ่งเบา 40 นาที (≈5.5 กม.)", 6),
  session("2027-01-21", "วิ่งเร็ว 4×800 ม. เพซ ~5:20 พัก 2 นาที", 6),
  session("2027-01-23", "วิ่งเบา 25 นาที (≈3.5 กม.)", 6),
  session("2027-01-24", "วิ่งยาว 10 กม. (เพซ 7:15–7:30)", 6),
  session("2027-01-26", "วิ่งเบา 35 นาที (≈5 กม.)", 7),
  session("2027-01-28", "วิ่งเทมโป 25 นาที เพซ ~6:00 (ซ้อมเพซแข่ง)", 7),
  session("2027-01-30", "วิ่งเบา 25 นาที (≈3.5 กม.)", 7),
  session("2027-01-31", "วิ่งยาว 8 กม. (เพซ 7:15–7:30)", 7),
  session("2027-02-02", "วิ่งเบา 30 นาที + เร่ง 4×100 ม.", 8),
  session("2027-02-04", "วิ่งเบา 20 นาที (≈3 กม.)", 8),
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
