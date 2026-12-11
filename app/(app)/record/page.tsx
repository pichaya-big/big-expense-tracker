import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { RecordView } from "@/features/ledger/components/record-view";

export const metadata: Metadata = { title: "บันทึกรายการ" };

export default function RecordPage() {
  return (
    <>
      <PageHeader
        title="บันทึกรายการ"
        description="จดรายรับ-รายจ่ายประจำวัน และดูรายการที่บันทึกไว้"
      />
      <RecordView />
    </>
  );
}
