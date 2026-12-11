"use server";

import { getAllowedUser } from "@/lib/auth";
import { parseThaiDate } from "@/lib/thai-date";
import type { FinanceAction } from "./finance-reducer";
import { PAYMENT_ICON_NAMES } from "./payment-icons";
import { getDb, isDatabaseConfigured, loadFinanceState } from "./queries";
import type { FinanceState, Tone, Transaction, TransactionType } from "./types";

// Server Action เป็น endpoint ที่ใครก็ยิง POST มาได้ จึงตรวจสิทธิ์และ input ทุกครั้ง

const TONES: Tone[] = ["primary", "success", "tertiary", "warning"];
const TYPES: TransactionType[] = ["income", "expense"];
const DEFAULT_BUDGET_LIMIT = 2000;

function text(value: unknown, field: string, max: number): string {
  if (typeof value !== "string") throw new Error(`Invalid ${field}`);
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > max) throw new Error(`Invalid ${field}`);
  return trimmed;
}

function money(value: unknown, field: string, { allowZero = false } = {}): number {
  if (typeof value !== "number" || !Number.isFinite(value)) throw new Error(`Invalid ${field}`);
  if (value < 0 || (!allowZero && value === 0) || value >= 1e10) throw new Error(`Invalid ${field}`);
  return value;
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], field: string): T {
  if (typeof value !== "string" || !allowed.includes(value as T)) {
    throw new Error(`Invalid ${field}`);
  }
  return value as T;
}

const MAX_NAME_LENGTH = 50;
const MAX_AVATAR_LENGTH = 200_000; // data URL ที่ย่อเหลือ ~256px ปกติไม่เกิน ~40,000 ตัวอักษร
// รับเฉพาะรูปแรสเตอร์ (ไม่รับ SVG เพราะอาจฝังสคริปต์)
const AVATAR_PATTERN = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

/** ชื่อที่แสดง: ว่างได้ (กลับไปใช้ค่าเริ่มต้นในหน้าจอ) แต่ไม่เกิน MAX_NAME_LENGTH */
function profileName(value: unknown): string {
  if (typeof value !== "string") throw new Error("Invalid name");
  const trimmed = value.trim();
  if (trimmed.length > MAX_NAME_LENGTH) throw new Error("Invalid name");
  return trimmed;
}

function profileAvatar(value: unknown): string | null {
  if (value === null) return null;
  if (typeof value !== "string" || value.length > MAX_AVATAR_LENGTH || !AVATAR_PATTERN.test(value)) {
    throw new Error("Invalid avatar");
  }
  return value;
}

function id(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) {
    throw new Error("Invalid id");
  }
  return value;
}

/** ต้องมี DB และผู้ใช้ที่ล็อกอิน+ได้รับอนุญาตเท่านั้น (ไม่เชื่อ proxy หรือ UI) */
async function assertAccess() {
  if (!isDatabaseConfigured()) throw new Error("DATABASE_URL is not set");
  if (!(await getAllowedUser())) throw new Error("Unauthorized");
}

/** ดึงข้อมูลล่าสุดจาก DB (ใช้ซิงก์หน้าบ้านหลัง action ล้มเหลว) */
export async function refreshFinanceState(): Promise<FinanceState> {
  await assertAccess();
  return loadFinanceState();
}

type Db = Awaited<ReturnType<typeof getDb>>;

/** ตรวจรายการจาก client แล้วแปลงเป็นข้อมูลที่ Prisma รับ (หมวดและช่องทางต้องมีอยู่จริง) */
async function transactionData(prisma: Db, t: Transaction) {
  const type = oneOf(t.type, TYPES, "type");
  const [category, method] = await Promise.all([
    prisma.category.findFirst({ where: { name: text(t.category, "category", 100), type } }),
    prisma.paymentMethod.findFirst({ where: { name: text(t.method, "method", 100) } }),
  ]);
  if (!category || !method) throw new Error("Unknown category or payment method");
  return {
    occurredAt: parseThaiDate(text(t.date, "date", 30)),
    title: text(t.title, "title", 200),
    type,
    amount: money(t.amount, "amount"),
    note: typeof t.note === "string" ? t.note.trim().slice(0, 500) : "",
    categoryId: category.id,
    paymentMethodId: method.id,
  };
}

/** รับ action เดียวกับ reducer ฝั่งหน้าบ้าน บันทึกลง DB แล้วคืน state ล่าสุดทั้งก้อน */
export async function applyFinanceAction(action: FinanceAction): Promise<FinanceState> {
  await assertAccess();
  const prisma = await getDb();

  switch (action.type) {
    case "transaction/add":
      await prisma.transaction.create({ data: await transactionData(prisma, action.transaction) });
      break;

    case "transaction/update":
      // updateMany: ถ้า id ไม่มีอยู่แล้วจะไม่ทำอะไร และหน้าบ้านจะซิงก์กลับเป็นข้อมูลจริง
      await prisma.transaction.updateMany({
        where: { id: id(action.transaction.id) },
        data: await transactionData(prisma, action.transaction),
      });
      break;

    case "transaction/remove":
      await prisma.transaction.deleteMany({ where: { id: id(action.id) } });
      break;

    case "budget/setLimit": {
      const category = await prisma.category.findFirst({
        where: { name: text(action.category, "category", 100), type: "expense" },
      });
      if (!category) throw new Error("Unknown category");
      const limit = money(action.limit, "limit", { allowZero: true });
      await prisma.budget.upsert({
        where: { categoryId: category.id },
        update: { limit },
        create: { categoryId: category.id, limit },
      });
      break;
    }

    case "goal/add": {
      const g = action.goal;
      const target = money(g.target, "target");
      await prisma.goal.create({
        data: {
          title: text(g.title, "title", 200),
          saved: Math.min(target, money(g.saved, "saved", { allowZero: true })),
          target,
          deadline: parseThaiDate(text(g.deadline, "deadline", 30)),
        },
      });
      break;
    }

    case "goal/deposit": {
      const goalId = id(action.id);
      const amount = money(action.amount, "amount");
      await prisma.$transaction(async (tx) => {
        const goal = await tx.goal.findUnique({ where: { id: goalId } });
        if (!goal) return;
        const saved = Math.min(goal.target.toNumber(), goal.saved.toNumber() + amount);
        await tx.goal.update({ where: { id: goalId }, data: { saved } });
      });
      break;
    }

    case "category/add": {
      const c = action.category;
      const name = text(c.name, "name", 100);
      const type = oneOf(c.type, TYPES, "type");
      // name เป็น unique ทั้งตาราง — ถ้ามีอยู่แล้วไม่ทำอะไร (เหมือนที่ reducer ทำ)
      const exists = await prisma.category.findUnique({ where: { name } });
      if (exists) break;
      await prisma.category.create({
        data: {
          name,
          type,
          icon: text(c.icon, "icon", 50),
          tone: oneOf(c.tone, TONES, "tone"),
          // หมวดรายจ่ายใหม่ได้แถวงบประมาณด้วย เหมือนใน reducer
          ...(type === "expense" ? { budget: { create: { limit: DEFAULT_BUDGET_LIMIT } } } : {}),
        },
      });
      break;
    }

    case "category/remove": {
      const categoryId = id(action.id);
      // ถ้ามีรายการใช้หมวดนี้อยู่ ไม่ลบ (FK) — หน้าบ้านจะซิงก์กลับมาเป็นข้อมูลจริง
      const used = await prisma.transaction.count({ where: { categoryId } });
      if (used > 0) break;
      await prisma.$transaction([
        prisma.budget.deleteMany({ where: { categoryId } }),
        prisma.category.deleteMany({ where: { id: categoryId } }),
      ]);
      break;
    }

    case "paymentMethod/toggle": {
      const methodId = id(action.id);
      const method = await prisma.paymentMethod.findUnique({ where: { id: methodId } });
      if (method) {
        await prisma.paymentMethod.update({
          where: { id: methodId },
          data: { enabled: !method.enabled },
        });
      }
      break;
    }

    case "paymentMethod/add": {
      const m = action.method;
      const name = text(m.name, "name", MAX_NAME_LENGTH);
      // name เป็น unique ทั้งตาราง — ถ้ามีอยู่แล้วไม่ทำอะไร (เหมือนที่ reducer ทำ)
      const exists = await prisma.paymentMethod.findUnique({ where: { name } });
      if (exists) break;
      await prisma.paymentMethod.create({
        data: {
          name,
          icon: oneOf(m.icon, PAYMENT_ICON_NAMES, "icon"),
          tone: oneOf(m.tone, TONES, "tone"),
          enabled: true,
        },
      });
      break;
    }

    case "paymentMethod/remove": {
      const methodId = id(action.id);
      // ถ้ามีรายการใช้ช่องทางนี้อยู่ ไม่ลบ (FK) — หน้าบ้านจะซิงก์กลับมาเป็นข้อมูลจริง
      const used = await prisma.transaction.count({ where: { paymentMethodId: methodId } });
      if (used > 0) break;
      await prisma.paymentMethod.deleteMany({ where: { id: methodId } });
      break;
    }

    case "preferences/update": {
      const p = action.patch;
      const data = {
        ...(p.currency !== undefined && { currency: oneOf(p.currency, ["THB", "USD"], "currency") }),
        ...(p.dateFormat !== undefined && {
          dateFormat: oneOf(p.dateFormat, ["TH", "EN"], "dateFormat"),
        }),
        ...(p.budgetAlert !== undefined && { budgetAlert: p.budgetAlert === true }),
        ...(p.weeklySummary !== undefined && { weeklySummary: p.weeklySummary === true }),
      };
      await prisma.preferences.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
      break;
    }

    case "profile/update": {
      const p = action.patch;
      const data = {
        ...(p.name !== undefined && { displayName: profileName(p.name) }),
        ...(p.avatar !== undefined && { avatar: profileAvatar(p.avatar) }),
      };
      await prisma.preferences.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
      break;
    }

    case "reset":
      // เหมือน reducer: ล้างรายการและเป้าหมาย เก็บหมวดหมู่/งบ/ช่องทางชำระเงิน/การตั้งค่าไว้
      await prisma.$transaction([prisma.transaction.deleteMany(), prisma.goal.deleteMany()]);
      break;

    default:
      throw new Error("Unsupported action");
  }

  return loadFinanceState();
}
