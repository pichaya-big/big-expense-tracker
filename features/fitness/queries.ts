import { getDb } from "@/features/finance/queries";
import { toIsoDate } from "@/lib/thai-date";
import { PLAN, type SessionKind, type TrainingSession } from "./plan";

/**
 * แผนซ้อมทั้งหมดเรียงตามวัน (เรียกเฉพาะตอนมี DATABASE_URL)
 * ถ้าตารางยังว่างจะใส่แผนตั้งต้นให้ก่อน วันที่ซ้ำถูกข้ามจึงปลอดภัยแม้เปิดหน้าพร้อมกัน
 */
export async function loadPlan(): Promise<TrainingSession[]> {
  const prisma = await getDb();
  if ((await prisma.trainingSession.count()) === 0) {
    await prisma.trainingSession.createMany({
      data: PLAN.map((p) => ({
        date: new Date(`${p.date}T00:00:00Z`),
        title: p.title,
        kind: p.kind,
        week: p.week,
      })),
      skipDuplicates: true,
    });
  }
  const rows = await prisma.trainingSession.findMany({ orderBy: { date: "asc" } });
  return rows.map((r) => ({
    id: r.id,
    date: toIsoDate(r.date),
    title: r.title,
    kind: r.kind as SessionKind,
    week: r.week,
    done: r.done,
    photo: r.photoPath,
  }));
}
