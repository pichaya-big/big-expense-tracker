"use client";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { StatCard } from "@/components/ui/stat-card";
import { useFinance } from "@/features/finance/finance-provider";
import { currentMonthTransactions, summarize } from "@/features/finance/selectors";
import { formatPercent, formatTHB } from "@/lib/format";

export function KpiStrip() {
  const { state } = useFinance();
  // ยอดคงเหลือสุทธิคือยอดสะสมทั้งหมด ส่วนรายรับ-รายจ่ายและอัตราการออมคิดเฉพาะเดือนนี้
  const balance = summarize(state.transactions).balance;
  const s = summarize(currentMonthTransactions(state.transactions));

  return (
    <section
      aria-label="สรุปยอดการเงินเดือนนี้"
      className="grid grid-cols-1 items-stretch gap-gutter-md md:grid-cols-3"
    >
      <Card as="article" className="h-full flex-row items-center justify-between gap-gutter-md">
        <div className="flex min-w-0 flex-col gap-gutter-xs">
          <span className="font-title text-title-md text-on-surface-variant">ยอดคงเหลือสุทธิ</span>
          <p className="font-mono text-mono-lg tabular-nums text-on-surface">{formatTHB(balance)}</p>
          <div className="mt-1">
            <Badge tone="success" icon="trending_up">
              ออมได้ {formatPercent(s.savingsRate)}
            </Badge>
          </div>
        </div>
        <span className="badge-3d flex size-16 shrink-0 items-center justify-center rounded-md bg-surface-variant text-primary">
          <Icon name="account_balance_wallet" filled className="text-display-lg" />
        </span>
      </Card>

      <StatCard
        label="รายรับรวมเดือนนี้"
        icon="south_west"
        iconTone="success"
        value={`+${formatTHB(s.income)}`}
        valueClassName="text-success"
        footer={`จาก ${s.incomeCount} รายการรับเข้า`}
      />

      <StatCard
        label="รายจ่ายรวมเดือนนี้"
        icon="north_east"
        iconTone="error"
        value={`-${formatTHB(s.expense)}`}
        valueClassName="text-error"
        footer={`จาก ${s.expenseCount} รายการใช้จ่าย`}
      />
    </section>
  );
}
