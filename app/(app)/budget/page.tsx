import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { AddGoalForm } from "@/features/budget/components/add-goal-form";
import { BudgetKpis } from "@/features/budget/components/budget-kpis";
import { BudgetList } from "@/features/budget/components/budget-list";
import { GoalsCard } from "@/features/budget/components/goals-card";

export const metadata: Metadata = { title: "งบประมาณและเป้าหมาย" };

export default function BudgetPage() {
  return (
    <>
      <PageHeader
        title="งบประมาณรายเดือนและเป้าหมายการออม"
        description="กำหนดเพดานการใช้จ่ายรายหมวดหมู่ พร้อมติดตามความคืบหน้าของเป้าหมายออมเงิน"
      />
      <BudgetKpis />
      <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-12">
        <div className="lg:col-span-7">
          <BudgetList />
        </div>
        <div className="flex flex-col gap-gutter-lg lg:col-span-5">
          <GoalsCard />
          <AddGoalForm />
        </div>
      </div>
    </>
  );
}
