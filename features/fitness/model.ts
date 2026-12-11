import { shiftIsoDate } from "@/lib/thai-date";

/** ข้อมูลและกติกาของการออกกำลังกาย ใช้ร่วมกันทั้งหน้าบ้านและ server action (ไฟล์นี้ไม่ใช่ "use server") */

export interface Workout {
  id: number;
  /** วันที่ในรูป "YYYY-MM-DD" */
  date: string;
  activity: string;
  durationMin: number;
  /** null เมื่อไม่ได้วัดระยะ (เช่น โยคะ เวท) */
  distanceKm: number | null;
  note: string;
}

export interface ActivityOption {
  /** ค่าที่เก็บในฐานข้อมูล (ไม่เปลี่ยนหลังเริ่มใช้งาน) */
  name: string;
  label: string;
  icon: string;
  /** แสดงช่องระยะทางหรือไม่ */
  hasDistance: boolean;
}

export const ACTIVITIES: readonly ActivityOption[] = [
  { name: "run", label: "วิ่ง", icon: "directions_run", hasDistance: true },
  { name: "walk", label: "เดินเร็ว", icon: "directions_walk", hasDistance: true },
  { name: "bike", label: "ปั่นจักรยาน", icon: "directions_bike", hasDistance: true },
  { name: "swim", label: "ว่ายน้ำ", icon: "pool", hasDistance: true },
  { name: "weights", label: "เวท", icon: "fitness_center", hasDistance: false },
  { name: "yoga", label: "โยคะ", icon: "self_improvement", hasDistance: false },
];

export const ACTIVITY_NAMES: readonly string[] = ACTIVITIES.map((a) => a.name);

export function activityOf(name: string): ActivityOption | undefined {
  return ACTIVITIES.find((a) => a.name === name);
}

export const MAX_DURATION_MIN = 1440;
export const MAX_DISTANCE_KM = 1000;
export const MAX_NOTE_LENGTH = 200;

/** วันจันทร์ของสัปดาห์ที่มี `iso` อยู่ ("YYYY-MM-DD") */
export function weekStartOf(iso: string): string {
  const day = new Date(`${iso}T00:00:00Z`).getUTCDay(); // 0 = อาทิตย์
  const sinceMonday = (day + 6) % 7;
  return shiftIsoDate(iso, -sinceMonday);
}

export interface Totals {
  count: number;
  minutes: number;
  km: number;
}

export function totalsOf(workouts: Workout[]): Totals {
  let minutes = 0;
  let km = 0;
  for (const w of workouts) {
    minutes += w.durationMin;
    km += w.distanceKm ?? 0;
  }
  return { count: workouts.length, minutes, km: Math.round(km * 100) / 100 };
}

/** "YYYY-MM" ของวันที่ */
export function monthOf(iso: string): string {
  return iso.slice(0, 7);
}

/** เดือนย้อนหลัง `count` เดือนรวมเดือนปัจจุบัน ("YYYY-MM") เรียงเก่า → ใหม่ */
export function lastMonths(currentMonth: string, count: number): string[] {
  const [year, monthNumber] = currentMonth.split("-").map(Number);
  return Array.from({ length: count }, (_, i) => {
    const index = year * 12 + (monthNumber - 1) - (count - 1 - i);
    const y = Math.floor(index / 12);
    const m = (index % 12) + 1;
    return `${y}-${String(m).padStart(2, "0")}`;
  });
}
