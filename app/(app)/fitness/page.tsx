import type { Metadata } from "next";
import { Suspense } from "react";
import { isDatabaseConfigured } from "@/features/finance/queries";
import { FitnessView } from "@/features/fitness/components/fitness-view";
import { loadWorkouts } from "@/features/fitness/queries";

export const metadata: Metadata = { title: "ออกกำลังกาย" };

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
  const workouts = persist ? await loadWorkouts() : [];
  return <FitnessView initialWorkouts={workouts} persist={persist} />;
}

function FitnessSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-gutter-lg" aria-busy="true" aria-label="กำลังโหลดข้อมูล">
      <div className="h-10 w-1/3 rounded-xl bg-surface-container" />
      <div className="grid gap-gutter-md sm:grid-cols-3">
        <div className="h-28 rounded-3xl bg-surface-container" />
        <div className="h-28 rounded-3xl bg-surface-container" />
        <div className="h-28 rounded-3xl bg-surface-container" />
      </div>
      <div className="h-72 rounded-3xl bg-surface-container" />
    </div>
  );
}
