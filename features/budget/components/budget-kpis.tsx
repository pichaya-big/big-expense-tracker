"use client";

import { StatCard } from "@/components/ui/stat-card";
import { useFinance } from "@/features/finance/finance-provider";
import { budgetRows, currentMonthTransactions } from "@/features/finance/selectors";
import { formatPercent, formatTHB, formatTHBShort } from "@/lib/format";

export function BudgetKpis() {
  const { state } = useFinance();
  const rows = budgetRows(state.budgets, currentMonthTransactions(state.transactions), state.categories);
  const totalLimit = rows.reduce((sum, r) => sum + r.budget.limit, 0);
  const spent = rows.reduce((sum, r) => sum + r.spent, 0);
  const remaining = totalLimit - spent;
  const usedPct = totalLimit > 0 ? (spent / totalLimit) * 100 : 0;

  const saved = state.goals.reduce((sum, g) => sum + g.saved, 0);
  const target = state.goals.reduce((sum, g) => sum + g.target, 0);
  const goalPct = target > 0 ? (saved / target) * 100 : 0;

  return (
    <section
      aria-label="สรุปงบประมาณและเป้าหมายการออม"
      className="grid grid-cols-1 items-stretch gap-gutter-md md:grid-cols-3"
    >
      <StatCard
        label="งบประมาณรายเดือนรวม"
        icon="tune"
        value={formatTHB(totalLimit)}
        footer={`ครอบคลุม ${rows.length} หมวดหมู่หลักประจำเดือน`}
      />
      <StatCard
        label="ใช้จ่ายไปแล้วเดือนนี้"
        icon="payments"
        iconTone="error"
        value={formatTHB(spent)}
        valueClassName="text-primary"
        footer={`คิดเป็น ${formatPercent(usedPct)} · ${
          remaining >= 0 ? `เหลือ ${formatTHB(remaining)}` : `เกินงบ ${formatTHB(Math.abs(remaining))}`
        }`}
      />
      <StatCard
        label="ยอดออมสะสมตามเป้าหมาย"
        icon="flag"
        iconTone="success"
        value={formatTHBShort(saved)}
        valueClassName="text-success"
        footer={`จากเป้าหมายรวม ${formatTHBShort(target)} (${formatPercent(goalPct)})`}
      />
    </section>
  );
}
