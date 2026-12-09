import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { LedgerView } from "@/features/ledger/components/ledger-view";

export const metadata: Metadata = { title: "สมุดบัญชี" };

export default function LedgerPage() {
  return (
    <>
      <PageHeader
        title="สมุดบัญชีและวิเคราะห์การเงิน"
        description="จดบันทึกรายรับ-รายจ่ายประจำวัน พร้อมสรุปสัดส่วนการใช้จ่ายแบบเรียลไทม์"
      />
      <LedgerView />
    </>
  );
}
