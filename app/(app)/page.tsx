import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { DailySummary } from "@/features/ledger/components/daily-summary";
import { KpiStrip } from "@/features/ledger/components/kpi-strip";
import { LedgerPanel } from "@/features/ledger/components/ledger-panel";
import { QuickAddForm } from "@/features/ledger/components/quick-add-form";
import { SpendingOverview } from "@/features/ledger/components/spending-overview";

export const metadata: Metadata = { title: "สมุดบัญชี" };

export default function LedgerPage() {
  return (
    <>
      <PageHeader
        title="สมุดบัญชีและวิเคราะห์การเงิน"
        description="จดบันทึกรายรับ-รายจ่ายประจำวัน พร้อมสรุปสัดส่วนการใช้จ่ายแบบเรียลไทม์"
      />
      <KpiStrip />
      <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-lg lg:col-span-7">
          <DailySummary />
          <LedgerPanel />
        </div>
        <div className="flex flex-col gap-gutter-lg lg:col-span-5">
          <QuickAddForm />
          <SpendingOverview />
        </div>
      </div>
    </>
  );
}
