import type { Metadata } from "next";
import { Suspense } from "react";
import { isDatabaseConfigured } from "@/features/finance/queries";
import { FitnessView } from "@/features/fitness/components/fitness-view";
import { PLAN, type TrainingSession } from "@/features/fitness/plan";
import { loadPlan } from "@/features/fitness/queries";
import { logger } from "@/lib/logger";

export const metadata: Metadata = { title: "แผนซ้อมวิ่ง" };

export default function FitnessPage() {
  // การอ่าน DB ต้องอยู่ใน Suspense เพื่อให้ Next.js ส่งโครงหน้าก่อนแล้วค่อยเติมข้อมูล
  return (
    <Suspense fallback={<FitnessSkeleton />}>
      <FitnessData />
    </Suspense>
  );
}

async function FitnessData() {
  const persist = isDatabaseConfigured();
  // ไม่มีฐานข้อมูลก็ยังดูแผนได้ แต่ติ๊กหรือบันทึกไม่ได้
  const sessions: TrainingSession[] = persist
    ? await loadPlan()
    : PLAN.map((p, i) => ({ ...p, id: i + 1, done: false, photo: null }));
  logger.debug("fitness page rendered", { persist, sessions: sessions.length });
  return <FitnessView initialSessions={sessions} persist={persist} />;
}

function FitnessSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-gutter-lg" aria-busy="true" aria-label="กำลังโหลดข้อมูล">
      <div className="h-10 w-1/3 rounded-xl bg-surface-container" />
      <div className="h-32 rounded-3xl bg-surface-container" />
      <div className="h-48 rounded-3xl bg-surface-container" />
      <div className="h-48 rounded-3xl bg-surface-container" />
    </div>
  );
}
