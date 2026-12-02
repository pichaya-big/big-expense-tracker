"use client";

import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import { useFinance } from "@/features/finance/finance-provider";
import { expenseByCategory, summarize } from "@/features/finance/selectors";
import { formatPercent, formatTHB } from "@/lib/format";
import { monthlyTrend } from "../data";

const DAYS_IN_MONTH = 30;
const LAST_MONTH_EXPENSE = monthlyTrend[monthlyTrend.length - 2].expense;

export function AnalyticsKpis() {
  const { state } = useFinance();
  const s = summarize(state.transactions);
  const top = expenseByCategory(state.transactions, state.categories)[0];

  const dailyAverage = s.expense / DAYS_IN_MONTH;
  const lastMonthDaily = LAST_MONTH_EXPENSE / DAYS_IN_MONTH;
  const change = lastMonthDaily > 0 ? ((dailyAverage - lastMonthDaily) / lastMonthDaily) * 100 : 0;
  const down = change <= 0;

  return (
    <section
      aria-label="ตัวชี้วัดแนวโน้มการเงิน"
      className="grid grid-cols-1 items-stretch gap-gutter-md md:grid-cols-3"
    >
      <StatCard
        label="รายจ่ายเฉลี่ยต่อวัน"
        icon="today"
        value={formatTHB(dailyAverage)}
        footer={
          <span className="flex flex-wrap items-center gap-gutter-xs">
            <Badge tone={down ? "success" : "error"} icon={down ? "trending_down" : "trending_up"}>
              {down ? "ลดลง" : "เพิ่มขึ้น"} {formatPercent(Math.abs(change))}
            </Badge>
            <span>เทียบเดือน พ.ย.</span>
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
