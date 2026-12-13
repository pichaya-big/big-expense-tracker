"use server";

import { getAllowedUser } from "@/lib/auth";
import { todayBangkokIso, toIsoDate } from "@/lib/thai-date";
import { isDatabaseConfigured, getDb } from "@/features/finance/queries";
import { loadPlan } from "./queries";
import { MAX_NOTE_LENGTH, type TrainingSession } from "./plan";

// Server Action เป็น endpoint ที่ใครก็ยิง POST มาได้ จึงตรวจสิทธิ์และ input ทุกครั้ง

async function assertAccess() {
  if (!isDatabaseConfigured()) throw new Error("DATABASE_URL is not set");
  if (!(await getAllowedUser())) throw new Error("Unauthorized");
}

function validId(id: unknown): number {
  if (typeof id !== "number" || !Number.isInteger(id) || id < 1) throw new Error("Invalid id");
  return id;
}

/** ติ๊ก/ยกเลิกว่าซ้อมเสร็จแล้ว (ติ๊กรายการของวันที่ยังไม่ถึงไม่ได้) แล้วคืนแผนล่าสุด */
export async function setSessionDone(id: number, done: boolean): Promise<TrainingSession[]> {
  await assertAccess();
  validId(id);
  if (typeof done !== "boolean") throw new Error("Invalid done");
  const prisma = await getDb();
  const row = await prisma.trainingSession.findUnique({ where: { id } });
  if (!row) throw new Error("Not found");
  if (done && toIsoDate(row.date) > todayBangkokIso()) throw new Error("Future session");
  await prisma.trainingSession.update({ where: { id }, data: { done } });
  return loadPlan();
}

/** บันทึกหมายเหตุของรายการซ้อม แล้วคืนแผนล่าสุด */
export async function setSessionNote(id: number, note: string): Promise<TrainingSession[]> {
  await assertAccess();
  validId(id);
  if (typeof note !== "string" || note.trim().length > MAX_NOTE_LENGTH) throw new Error("Invalid note");
  const prisma = await getDb();
  const result = await prisma.trainingSession.updateMany({ where: { id }, data: { note: note.trim() } });
  if (result.count === 0) throw new Error("Not found");
  return loadPlan();
}
