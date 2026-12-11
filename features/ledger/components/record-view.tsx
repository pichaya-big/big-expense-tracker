"use client";

import { DailySummary } from "./daily-summary";
import { LedgerPanel } from "./ledger-panel";
import { QuickAddForm } from "./quick-add-form";

/** หน้าบันทึก: กรอกรายการใหม่และดูรายการที่บันทึกไว้ แยกจากหน้าภาพรวม */
export function RecordView() {
  return (
    <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-12">
      <div className="flex flex-col gap-gutter-lg lg:col-span-7">
        <DailySummary />
        <LedgerPanel />
      </div>
      {/* บนมือถือวางฟอร์มบันทึกไว้เหนือรายการ จะได้กรอกข้อมูลได้โดยไม่ต้องเลื่อนลงไปล่างสุด */}
      <div className="order-first flex flex-col gap-gutter-lg lg:order-0 lg:col-span-5">
        <QuickAddForm />
      </div>
    </div>
  );
}
