"use server";

import { getAllowedUser } from "@/lib/auth";
import { isIsoDate, todayBangkokIso } from "@/lib/thai-date";
import { isDatabaseConfigured, getDb } from "@/features/finance/queries";
import { loadWorkouts } from "./queries";
import {
  ACTIVITY_NAMES,
  MAX_DISTANCE_KM,
  MAX_DURATION_MIN,
  MAX_NOTE_LENGTH,
  type Workout,
} from "./model";

// Server Action เป็น endpoint ที่ใครก็ยิง POST มาได้ จึงตรวจสิทธิ์และ input ทุกครั้ง

async function assertAccess() {
  if (!isDatabaseConfigured()) throw new Error("DATABASE_URL is not set");
  if (!(await getAllowedUser())) throw new Error("Unauthorized");
}

function integer(value: unknown, min: number, max: number, field: string): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
    throw new Error(`Invalid ${field}`);
  }
  return value;
}

export interface WorkoutInput {
  date: string;
  activity: string;
  durationMin: number;
  distanceKm: number | null;
  note: string;
}

/** เพิ่มการออกกำลังกาย แล้วคืนรายการทั้งหมดล่าสุด */
export async function addWorkout(input: WorkoutInput): Promise<Workout[]> {
  await assertAccess();

  if (typeof input.date !== "string" || !isIsoDate(input.date)) throw new Error("Invalid date");
  if (input.date > todayBangkokIso()) throw new Error("Future date");
  if (typeof input.activity !== "string" || !ACTIVITY_NAMES.includes(input.activity)) {
    throw new Error("Invalid activity");
  }
  const durationMin = integer(input.durationMin, 1, MAX_DURATION_MIN, "duration");
  let distanceKm: number | null = null;
  if (input.distanceKm !== null) {
    if (typeof input.distanceKm !== "number" || !Number.isFinite(input.distanceKm)) {
      throw new Error("Invalid distance");
    }
    if (input.distanceKm <= 0 || input.distanceKm > MAX_DISTANCE_KM) throw new Error("Invalid distance");
    distanceKm = Math.round(input.distanceKm * 100) / 100;
  }
  if (typeof input.note !== "string" || input.note.trim().length > MAX_NOTE_LENGTH) {
    throw new Error("Invalid note");
  }

  const prisma = await getDb();
  await prisma.workout.create({
    data: {
      occurredAt: new Date(`${input.date}T00:00:00Z`),
      activity: input.activity,
      durationMin,
      distanceKm,
      note: input.note.trim(),
    },
  });
  return loadWorkouts();
}

/** ลบการออกกำลังกาย แล้วคืนรายการทั้งหมดล่าสุด */
export async function removeWorkout(id: number): Promise<Workout[]> {
  await assertAccess();
  integer(id, 1, Number.MAX_SAFE_INTEGER, "id");
  const prisma = await getDb();
  await prisma.workout.deleteMany({ where: { id } });
  return loadWorkouts();
}
