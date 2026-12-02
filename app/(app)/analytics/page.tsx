import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { AnalyticsKpis } from "@/features/analytics/components/analytics-kpis";
import { CategoryComparison } from "@/features/analytics/components/category-comparison";
import { TrendChart } from "@/features/analytics/components/trend-chart";
import { WeekdayInsights } from "@/features/analytics/components/weekday-insights";

export const metadata: Metadata = { title: "วิเคราะห์รายเดือน" };

export default function AnalyticsPage() {
  return (
    <>
      <PageHeader
        title="วิเคราะห์รายเดือนและแนวโน้มรายจ่าย"
        description="ติดตามกระแสเงินสด เปรียบเทียบรายจ่ายแต่ละหมวด และพฤติกรรมการใช้จ่ายรายวัน"
      />
      <AnalyticsKpis />
      <TrendChart />
      <div className="grid grid-cols-1 items-stretch gap-gutter-lg lg:grid-cols-2">
        <CategoryComparison />
        <WeekdayInsights />
      </div>
    </>
  );
}
