"use client";

import { useState } from "react";
import { useFinance } from "@/features/finance/finance-provider";
import { summarize, transactionsInMonth } from "@/features/finance/selectors";
import { toThaiMonthShort, todayBangkokIso } from "@/lib/thai-date";
import { BalanceHero } from "./balance-hero";
import { QuickActions } from "./quick-actions";
import { RecentTransactions } from "./recent-transactions";
import { SpendingOverview } from "./spending-overview";

const MONTH_PATTERN = /^\d{4}-\d{2}$/;

/** หน้าภาพรวมแบบแอปธนาคาร: ทักทาย ยอดหลัก ทางลัด รายการล่าสุด และสัดส่วนการใช้จ่าย (เลือกเดือนได้ ไม่เลือกเดือนในอนาคต) */
export function DashboardView() {
  const { state } = useFinance();
  const currentMonth = todayBangkokIso().slice(0, 7);
  const [month, setMonth] = useState(currentMonth);

  const monthTransactions = transactionsInMonth(state.transactions, month);
  const summary = summarize(monthTransactions);
  const balance = summarize(state.transactions).balance;
  const [year, monthNumber] = month.split("-").map(Number);
  const monthLabel = toThaiMonthShort(new Date(Date.UTC(year, monthNumber - 1, 1)));
  const greetingName = state.profile.name || "คุณ";

  return (
    <>
      <div className="flex items-center justify-between gap-gutter-sm">
        <div className="flex min-w-0 flex-col">
          <span className="font-body text-body-sm text-on-surface-variant">ยินดีต้อนรับกลับ</span>
          <h1 className="truncate font-headline text-headline-md text-on-surface">สวัสดี, {greetingName}</h1>
        </div>
        <label className="flex shrink-0 items-center gap-2 rounded-full border border-outline-variant/50 bg-surface-lowest px-3 py-1.5 font-label text-label-sm text-on-surface-variant">
          <span className="sr-only sm:not-sr-only">เดือน</span>
          <input
            type="month"
            value={month}
            max={currentMonth}
            aria-label="เลือกเดือนที่แสดงสรุป"
            onChange={(e) => {
              if (MONTH_PATTERN.test(e.target.value)) setMonth(e.target.value);
            }}
            className="bg-transparent font-mono text-mono-md text-on-surface focus-visible:outline-none"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-lg lg:col-span-5">
          <BalanceHero
            balance={balance}
            income={summary.income}
            expense={summary.expense}
            savingsRate={summary.savingsRate}
            monthLabel={monthLabel}
          />
          <QuickActions />
        </div>
        <div className="flex flex-col gap-gutter-lg lg:col-span-7">
          <RecentTransactions transactions={monthTransactions} />
          <SpendingOverview transactions={monthTransactions} monthLabel={monthLabel} />
        </div>
      </div>
    </>
  );
}
