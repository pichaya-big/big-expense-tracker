"use client";

import { useState } from "react";
import { useFinance } from "@/features/finance/finance-provider";
import { transactionsInMonth } from "@/features/finance/selectors";
import { toThaiMonthShort, todayBangkokIso } from "@/lib/thai-date";
import { DailySummary } from "./daily-summary";
import { KpiStrip } from "./kpi-strip";
import { LedgerPanel } from "./ledger-panel";
import { QuickAddForm } from "./quick-add-form";
import { SpendingOverview } from "./spending-overview";

const MONTH_PATTERN = /^\d{4}-\d{2}$/;

/** หน้าสมุดบัญชี: เลือกเดือนที่ต้องการดูสรุปได้ (ค่าเริ่มต้นคือเดือนนี้ ไม่เลือกเดือนในอนาคต) */
export function LedgerView() {
  const { state } = useFinance();
  const currentMonth = todayBangkokIso().slice(0, 7);
  const [month, setMonth] = useState(currentMonth);

  const monthTransactions = transactionsInMonth(state.transactions, month);
  const [year, monthNumber] = month.split("-").map(Number);
  const monthLabel = toThaiMonthShort(new Date(Date.UTC(year, monthNumber - 1, 1)));

  return (
    <>
      <div className="flex flex-wrap items-center justify-end gap-gutter-sm">
        <label className="flex items-center gap-gutter-sm font-label text-label-sm text-on-surface-variant">
          <span>เดือนที่แสดงสรุป</span>
          <input
            type="month"
            value={month}
            max={currentMonth}
            onChange={(e) => {
              if (MONTH_PATTERN.test(e.target.value)) setMonth(e.target.value);
            }}
            className="h-9 rounded-md border border-outline-variant/50 bg-surface-lowest px-2 font-mono text-mono-md text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </label>
      </div>
      <KpiStrip transactions={monthTransactions} monthLabel={monthLabel} />
      <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-lg lg:col-span-7">
          <DailySummary />
          <LedgerPanel />
        </div>
        {/* บนมือถือวางฟอร์มบันทึกไว้เหนือรายการ จะได้กรอกข้อมูลได้โดยไม่ต้องเลื่อนลงไปล่างสุด */}
        <div className="order-first flex flex-col gap-gutter-lg lg:order-0 lg:col-span-5">
          <QuickAddForm />
          <SpendingOverview transactions={monthTransactions} monthLabel={monthLabel} />
        </div>
      </div>
    </>
  );
}
