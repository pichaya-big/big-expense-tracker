import { toThaiDate, toThaiMonthYear } from "@/lib/thai-date";
import { logger } from "@/lib/logger";
import { initialFinanceState } from "./data";
import type { FinanceState } from "./types";

let warnedNoDatabase = false;

/** มี DATABASE_URL หรือไม่ — ถ้าไม่มี แอปจะทำงานแบบเดิม (ข้อมูลในหน่วยความจำ ไม่บันทึกลง DB) */
export function isDatabaseConfigured(): boolean {
  const configured = Boolean(process.env.DATABASE_URL);
  if (!configured && !warnedNoDatabase) {
    warnedNoDatabase = true; // เตือนครั้งเดียวต่อโปรเซส ไม่ท่วมล็อก
    logger.warn("DATABASE_URL is missing: running without persistence (demo mode)");
  }
  return configured;
}

/** โหลด Prisma แบบ lazy เพื่อไม่ให้ import พังตอนที่ยังไม่ได้ตั้งค่า DATABASE_URL */
export async function getDb() {
  const { prisma } = await import("@/lib/prisma");
  return prisma;
}

/** อ่านข้อมูลทั้งหมดจาก DB แล้วแปลงเป็นรูปแบบ FinanceState ที่หน้าบ้านใช้ */
export async function loadFinanceState(): Promise<FinanceState> {
  const prisma = await getDb();

  const [transactions, categories, budgets, goals, paymentMethods, preferences] =
    await Promise.all([
      prisma.transaction.findMany({
        include: { category: true, paymentMethod: true },
        orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
      }),
      prisma.category.findMany({ orderBy: { id: "asc" } }),
      prisma.budget.findMany({ include: { category: true }, orderBy: { id: "asc" } }),
      prisma.goal.findMany({ orderBy: { id: "asc" } }),
      prisma.paymentMethod.findMany({ orderBy: { id: "asc" } }),
      prisma.preferences.findUnique({ where: { id: 1 } }),
    ]);

  return {
    profile: {
      name: preferences?.displayName ?? "",
      avatar: preferences?.avatar ?? null,
    },
    transactions: transactions.map((t) => ({
      id: t.id,
      date: toThaiDate(t.occurredAt),
      title: t.title,
      category: t.category.name,
      type: t.type,
      amount: t.amount.toNumber(),
      method: t.paymentMethod.name,
      note: t.note,
    })),
    categories: categories.map((c) => ({
      id: c.id,
      name: c.name,
      icon: c.icon,
      tone: c.tone,
      type: c.type,
    })),
    budgets: budgets.map((b) => ({ category: b.category.name, limit: b.limit.toNumber() })),
    goals: goals.map((g) => ({
      id: g.id,
      title: g.title,
      saved: g.saved.toNumber(),
      target: g.target.toNumber(),
      deadline: toThaiMonthYear(g.deadline),
    })),
    paymentMethods: paymentMethods.map((m) => ({
      id: m.id,
      name: m.name,
      icon: m.icon,
      tone: m.tone,
      enabled: m.enabled,
    })),
    preferences: preferences
      ? {
          currency: preferences.currency,
          dateFormat: preferences.dateFormat,
          budgetAlert: preferences.budgetAlert,
          weeklySummary: preferences.weeklySummary,
        }
      : initialFinanceState.preferences,
  };
}

/**
 * ข้อมูลเริ่มต้นของ layout: ถ้าตั้ง DATABASE_URL แล้วอ่านจาก DB (persist = true)
 * ถ้ายังไม่ตั้ง ใช้ข้อมูลตัวอย่างในหน่วยความจำเหมือนเดิม (persist = false)
 */
export async function loadInitialFinance(): Promise<{ state: FinanceState; persist: boolean }> {
  if (!isDatabaseConfigured()) return { state: initialFinanceState, persist: false };
  return { state: await loadFinanceState(), persist: true };
}
