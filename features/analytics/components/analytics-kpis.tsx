"use client";

import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import { useFinance } from "@/features/finance/finance-provider";
import { currentMonthTransactions, expenseByCategory, summarize } from "@/features/finance/selectors";
import { formatPercent, formatTHB } from "@/lib/format";
import { monthStats } from "../derive";

export function AnalyticsKpis() {
  const { state } = useFinance();
  const thisMonth = currentMonthTransactions(state.transactions);
  const s = summarize(thisMonth);
  const top = expenseByCategory(thisMonth, state.categories)[0];
  const stats = monthStats(state.transactions);
  const change = stats.dailyChange;
  const down = change !== null && change <= 0;

  return (
    <section
      aria-label="ตัวชี้วัดแนวโน้มการเงิน"
      className="grid grid-cols-1 items-stretch gap-gutter-md md:grid-cols-3"
    >
      <StatCard
        label="รายจ่ายเฉลี่ยต่อวัน"
        icon="today"
        value={formatTHB(stats.dailyAverage)}
        footer={
          <span className="flex flex-wrap items-center gap-gutter-xs">
            {change !== null && (
              <Badge tone={down ? "success" : "error"} icon={down ? "trending_down" : "trending_up"}>
                {down ? "ลดลง" : "เพิ่มขึ้น"} {formatPercent(Math.abs(change))}
              </Badge>
            )}
            <span>
              {stats.hasPrevious ? `เทียบเดือน ${stats.previousLabel}` : "ยังไม่มีข้อมูลเดือนก่อนให้เทียบ"}
            </span>
          </span>
        }
      />
      <StatCard
        label="อัตราการออมสุทธิ"
        icon="savings"
        iconTone="success"
        value={formatPercent(s.savingsRate)}
        valueClassName="text-success"
        footer={`คงเหลือเก็บออม ${formatTHB(s.balance)} เดือนนี้`}
      />
      <StatCard
        label="หมวดที่ใช้จ่ายสูงสุด"
        icon={top?.category?.icon ?? "category"}
        iconTone="error"
        textValue
        value={top?.name ?? "—"}
        footer={
          top ? (
            <span className="font-mono text-mono-md text-error">
              {formatTHB(top.amount)} ({Math.round(top.share)}% ของรายจ่าย)
            </span>
          ) : (
            "ยังไม่มีรายจ่ายในเดือนนี้"
          )
        }
      />
    </section>
  );
}
