import { getDb } from "@/features/finance/queries";
import { toIsoDate } from "@/lib/thai-date";
import type { Workout } from "./model";

/** การออกกำลังกายทั้งหมด เรียงจากล่าสุด (เรียกเฉพาะตอนมี DATABASE_URL) */
export async function loadWorkouts(): Promise<Workout[]> {
  const prisma = await getDb();
  const rows = await prisma.workout.findMany({
    orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
  });
  return rows.map((w) => ({
    id: w.id,
    date: toIsoDate(w.occurredAt),
    activity: w.activity,
    durationMin: w.durationMin,
    distanceKm: w.distanceKm === null ? null : w.distanceKm.toNumber(),
    note: w.note,
  }));
}
