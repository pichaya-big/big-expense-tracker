import type { Metadata } from "next";
import { Suspense } from "react";
import { isDatabaseConfigured } from "@/features/finance/queries";
import { MonthlySummary } from "@/features/fitness/components/monthly-summary";
import { loadWorkouts } from "@/features/fitness/queries";

export const metadata: Metadata = { title: "สรุปการออกกำลังกาย" };

export default function FitnessSummaryPage() {
  // การอ่าน DB ต้องอยู่ใน Suspense เพื่อไม่ให้บล็อกการนำทาง
  return (
    <Suspense fallback={<div className="h-72 animate-pulse rounded-3xl bg-surface-container" aria-busy="true" />}>
      <SummaryData />
    </Suspense>
  );
}

async function SummaryData() {
  const workouts = isDatabaseConfigured() ? await loadWorkouts() : [];
  return <MonthlySummary workouts={workouts} />;
}
