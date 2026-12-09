import { parseThaiDate, THAI_MONTHS } from "@/lib/thai-date";
import type { Transaction, TransactionType } from "@/features/finance/types";

/*
 * ตัวเลขหน้าวิเคราะห์ทั้งหมดคำนวณจากรายการจริงในฐานข้อมูล (ไม่มีข้อมูลตัวอย่าง)
 * วันที่ของรายการเก็บตามปฏิทินไทย จึงนับเดือนและวันด้วยเวลาไทย (UTC+7)
 */

const DAY_MS = 86_400_000;
const BANGKOK_OFFSET_MS = 7 * 3_600_000;
/** จำนวนรายจ่ายขั้นต่ำก่อนจะวิเคราะห์รูปแบบรายวัน (น้อยกว่านี้จะเป็นเรื่องบังเอิญ) */
export const MIN_EXPENSES_FOR_PATTERN = 10;

export type TrendPeriod = "6m" | "12m" | "4w";

export interface TrendPoint {
  label: string;
  income: number;
  expense: number;
}

export const trendPeriodOptions: { value: TrendPeriod; label: string }[] = [
  { value: "6m", label: "6 เดือน" },
  { value: "12m", label: "12 เดือน" },
  { value: "4w", label: "รายสัปดาห์" },
];

interface Dated {
  type: TransactionType;
  amount: number;
  category: string;
  at: Date;
}

/** วันนี้ตามเวลาไทย เป็น Date แบบ UTC เที่ยงคืน (รูปแบบเดียวกับที่เก็บในฐานข้อมูล) */
export function todayBangkok(now: Date = new Date()): Date {
  const shifted = new Date(now.getTime() + BANGKOK_OFFSET_MS);
  return new Date(Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate()));
}

function toDated(transactions: Transaction[]): Dated[] {
  return transactions.map((t) => ({
    type: t.type,
    amount: t.amount,
    category: t.category,
    at: parseThaiDate(t.date),
  }));
}

/** ลำดับเดือนแบบต่อเนื่อง (ปี × 12 + เดือน) ใช้เทียบและวนลูปได้ง่าย */
function monthIndex(date: Date): number {
  return date.getUTCFullYear() * 12 + date.getUTCMonth();
}

function monthName(index: number): string {
  return THAI_MONTHS[((index % 12) + 12) % 12];
}

function oldestTime(items: Dated[]): number | null {
  let oldest: number | null = null;
  for (const item of items) {
    const time = item.at.getTime();
    if (oldest === null || time < oldest) oldest = time;
  }
  return oldest;
}

/** กราฟแนวโน้มแสดงเมื่อรายการที่เก่าที่สุดมีอายุเกิน 1 เดือน */
export function hasHistory(transactions: Transaction[], now: Date = new Date()): boolean {
  const oldest = oldestTime(toDated(transactions));
  if (oldest === null) return false;
  const oneMonthAgo = todayBangkok(now);
  oneMonthAgo.setUTCMonth(oneMonthAgo.getUTCMonth() - 1);
  return oldest < oneMonthAgo.getTime();
}

export function hasEnoughExpenses(transactions: Transaction[]): boolean {
  return transactions.filter((t) => t.type === "expense").length >= MIN_EXPENSES_FOR_PATTERN;
}

/**
 * จุดข้อมูลของกราฟแนวโน้ม
 * - 6 หรือ 12 เดือนล่าสุด โดยไม่นับเดือนก่อนรายการแรก
 * - หรือ 4 สัปดาห์ล่าสุด (สัปดาห์ละ 7 วัน ลงท้ายที่วันนี้)
 */
export function buildTrend(transactions: Transaction[], period: TrendPeriod, now: Date = new Date()): TrendPoint[] {
  const items = toDated(transactions);
  const today = todayBangkok(now);

  const totalsWhere = (inRange: (at: Date) => boolean): Pick<TrendPoint, "income" | "expense"> => {
    let income = 0;
    let expense = 0;
    for (const item of items) {
      if (!inRange(item.at)) continue;
      if (item.type === "income") income += item.amount;
      else expense += item.amount;
    }
    return { income, expense };
  };

  if (period === "4w") {
    return [0, 1, 2, 3].map((i) => {
      const end = today.getTime() - (3 - i) * 7 * DAY_MS;
      const start = end - 6 * DAY_MS;
      return {
        label: `สัปดาห์ ${i + 1}`,
        ...totalsWhere((at) => at.getTime() >= start && at.getTime() <= end),
      };
    });
  }

  const count = period === "12m" ? 12 : 6;
  const current = monthIndex(today);
  const oldest = oldestTime(items);
  const earliest = oldest === null ? current : monthIndex(new Date(oldest));
  const first = Math.max(current - count + 1, earliest);

  const points: TrendPoint[] = [];
  for (let m = first; m <= current; m++) {
    points.push({ label: monthName(m), ...totalsWhere((at) => monthIndex(at) === m) });
  }
  return points;
}

export interface MonthStats {
  /** ชื่อเดือนปัจจุบันและเดือนก่อน เช่น "ธ.ค." */
  currentLabel: string;
  previousLabel: string;
  /** เช่น "ธ.ค. 69" */
  shortLabel: string;
  /** เดือนก่อนมีรายการหรือไม่ ถ้าไม่มีจะเทียบอะไรไม่ได้ */
  hasPrevious: boolean;
  /** รายจ่ายเฉลี่ยต่อวันของเดือนนี้ (หารด้วยจำนวนวันที่ผ่านมาแล้ว) */
  dailyAverage: number;
  /** เปลี่ยนแปลงของค่าเฉลี่ยต่อวันเทียบเดือนก่อน (%) หรือ null ถ้าเทียบไม่ได้ */
  dailyChange: number | null;
  /** เปลี่ยนแปลงรายจ่ายรายหมวดเทียบเดือนก่อน (%) เฉพาะหมวดที่เดือนก่อนมีรายจ่าย */
  categoryChange: Map<string, number>;
}

export function monthStats(transactions: Transaction[], now: Date = new Date()): MonthStats {
  const items = toDated(transactions);
  const today = todayBangkok(now);
  const current = monthIndex(today);
  const previous = current - 1;

  const summarizeMonth = (m: number) => {
    const byCategory = new Map<string, number>();
    let expense = 0;
    let hasData = false;
    for (const item of items) {
      if (monthIndex(item.at) !== m) continue;
      hasData = true;
      if (item.type !== "expense") continue;
      expense += item.amount;
      byCategory.set(item.category, (byCategory.get(item.category) ?? 0) + item.amount);
    }
    return { expense, byCategory, hasData };
  };

  const cur = summarizeMonth(current);
  const prev = summarizeMonth(previous);
  const hasPrevious = prev.hasData;

  const daysInPrevious = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 0)).getUTCDate();
  const dailyAverage = cur.expense / today.getUTCDate();
  const previousDaily = prev.expense / daysInPrevious;
  const dailyChange =
    hasPrevious && previousDaily > 0 ? ((dailyAverage - previousDaily) / previousDaily) * 100 : null;

  const categoryChange = new Map<string, number>();
  if (hasPrevious) {
    for (const [name, before] of prev.byCategory) {
      if (before <= 0) continue;
      const after = cur.byCategory.get(name) ?? 0;
      categoryChange.set(name, Math.round(((after - before) / before) * 100));
    }
  }

  const shortYear = String((today.getUTCFullYear() + 543) % 100).padStart(2, "0");
  return {
    currentLabel: monthName(current),
    previousLabel: monthName(previous),
    shortLabel: `${monthName(current)} ${shortYear}`,
    hasPrevious,
    dailyAverage,
    dailyChange,
    categoryChange,
  };
}

// getUTCDay(): อาทิตย์ = 0 แสดงผลเริ่มจากวันจันทร์
const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
const WEEKDAY_LABELS = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];

/** ค่าเฉลี่ยรายจ่ายต่อวันของแต่ละวันในสัปดาห์ (ตั้งแต่รายการแรกถึงวันนี้) */
export function weekdayAverages(transactions: Transaction[], now: Date = new Date()): { label: string; amount: number }[] {
  const expenses = toDated(transactions).filter((item) => item.type === "expense");
  const oldest = oldestTime(expenses);
  if (oldest === null) return [];

  const today = todayBangkok(now).getTime();
  const totals = Array<number>(7).fill(0);
  const days = Array<number>(7).fill(0);
  for (const e of expenses) totals[e.at.getUTCDay()] += e.amount;
  for (let t = oldest; t <= today; t += DAY_MS) days[new Date(t).getUTCDay()] += 1;

  return WEEKDAY_ORDER.map((d) => ({
    label: WEEKDAY_LABELS[d],
    amount: totals[d] / Math.max(1, days[d]),
  }));
}

export interface Insight {
  tone: "success" | "accent";
  icon: string;
  text: string;
  /** ข้อความที่ไฮไลต์ ต้องเป็นส่วนหนึ่งของ text */
  highlight: string;
}

/** ข้อสังเกตจากข้อมูลจริง แสดงเฉพาะข้อที่มีข้อมูลพอ */
export function buildInsights(transactions: Transaction[], categoryChange: Map<string, number>): Insight[] {
  const insights: Insight[] = [];

  let biggestDrop: { name: string; change: number } | null = null;
  for (const [name, change] of categoryChange) {
    if (change <= -10 && (biggestDrop === null || change < biggestDrop.change)) {
      biggestDrop = { name, change };
    }
  }
  if (biggestDrop) {
    const pct = `${Math.abs(biggestDrop.change)}%`;
    insights.push({
      tone: "success",
      icon: "check_circle",
      text: `หมวด${biggestDrop.name}ลดลง ${pct} เมื่อเทียบกับเดือนก่อน`,
      highlight: pct,
    });
  }

  const expenses = toDated(transactions).filter((item) => item.type === "expense");
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  if (expenses.length >= MIN_EXPENSES_FOR_PATTERN && total > 0) {
    const weekend = expenses
      .filter((e) => e.at.getUTCDay() === 5 || e.at.getUTCDay() === 6)
      .reduce((sum, e) => sum + e.amount, 0);
    const pct = `${Math.round((weekend / total) * 100)}%`;
    insights.push({
      tone: "accent",
      icon: "insights",
      text: `รายจ่ายวันศุกร์–เสาร์คิดเป็น ${pct} ของยอดใช้จ่ายทั้งหมด`,
      highlight: pct,
    });
  }

  return insights;
}
