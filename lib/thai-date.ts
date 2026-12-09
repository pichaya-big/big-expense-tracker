/**
 * แปลงวันที่ไทยแบบสั้นไปมากับ Date (UTC) — ใช้ร่วมกันระหว่างหน้าบ้าน, server action และ seed
 * เก็บใน DB เป็นคอลัมน์ DATE จึงใช้ UTC ทั้งหมดเพื่อไม่ให้ timezone ของ server ทำให้วันเพี้ยน
 */
export const THAI_MONTHS = [
  "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
  "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
];

/** "1 ธ.ค. 69" (พ.ศ. 2 หลัก) หรือ "มี.ค. 2570" (ไม่มีวัน → วันที่ 1) → Date (UTC) */
export function parseThaiDate(text: string): Date {
  const parts = text.trim().split(/\s+/);
  const hasDay = parts.length === 3;
  if (!hasDay && parts.length !== 2) throw new Error(`Invalid Thai date: ${text}`);

  const day = hasDay ? Number(parts[0]) : 1;
  const monthName = hasDay ? parts[1] : parts[0];
  const yearText = hasDay ? parts[2] : parts[1];

  const month = THAI_MONTHS.indexOf(monthName);
  const buddhistYear = yearText.length === 2 ? 2500 + Number(yearText) : Number(yearText);
  if (month === -1 || !Number.isInteger(day) || day < 1 || day > 31 || !Number.isInteger(buddhistYear)) {
    throw new Error(`Invalid Thai date: ${text}`);
  }
  return new Date(Date.UTC(buddhistYear - 543, month, day));
}

/** Date (UTC) → "1 ธ.ค. 69" */
export function toThaiDate(date: Date): string {
  const year = String((date.getUTCFullYear() + 543) % 100).padStart(2, "0");
  return `${date.getUTCDate()} ${THAI_MONTHS[date.getUTCMonth()]} ${year}`;
}

/** Date (UTC) → "มิ.ย. 2570" */
export function toThaiMonthYear(date: Date): string {
  return `${THAI_MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear() + 543}`;
}

/** Date (UTC) → "ธ.ค. 69" (พ.ศ. 2 หลัก) */
export function toThaiMonthShort(date: Date): string {
  const year = String((date.getUTCFullYear() + 543) % 100).padStart(2, "0");
  return `${THAI_MONTHS[date.getUTCMonth()]} ${year}`;
}

const THAI_WEEKDAYS = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Date (UTC) → "2026-12-08" (ใช้เป็นค่าของ input type="date" และเทียบวันกัน) */
export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** วันนี้ตามเวลาไทย เป็น "YYYY-MM-DD" */
export function todayBangkokIso(now: Date = new Date()): string {
  return toIsoDate(new Date(now.getTime() + 7 * 3_600_000));
}

export function isIsoDate(value: string): boolean {
  return ISO_DATE.test(value) && !Number.isNaN(Date.parse(value));
}

/** เลื่อนวันที่แบบ "YYYY-MM-DD" ไปกี่วันก็ได้ (ลบได้) */
export function shiftIsoDate(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return toIsoDate(date);
}

/** "2026-12-08" → "วันอังคาร 8 ธ.ค. 2569" */
export function formatThaiLongDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  return `วัน${THAI_WEEKDAYS[date.getUTCDay()]} ${date.getUTCDate()} ${THAI_MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear() + 543}`;
}
