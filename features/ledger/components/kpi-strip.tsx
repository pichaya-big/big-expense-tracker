"use client";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { StatCard } from "@/components/ui/stat-card";
import { useFinance } from "@/features/finance/finance-provider";
import { summarize } from "@/features/finance/selectors";
import type { Transaction } from "@/features/finance/types";
import { formatPercent, formatTHB } from "@/lib/format";

/** การ์ดสรุปของเดือนที่เลือก ยอดคงเหลือสุทธิเป็นยอดสะสมทั้งหมด */
export function KpiStrip({ transactions, monthLabel }: Readonly<{ transactions: Transaction[]; monthLabel: string }>) {
  const { state } = useFinance();
  const balance = summarize(state.transactions).balance;
  const s = summarize(transactions);

  return (
    <section
      aria-label={`สรุปยอดการเงินของ${monthLabel}`}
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
        label={`รายรับรวม ${monthLabel}`}
        icon="south_west"
        iconTone="success"
        value={`+${formatTHB(s.income)}`}
        valueClassName="text-success"
        footer={`จาก ${s.incomeCount} รายการรับเข้า`}
      />

      <StatCard
        label={`รายจ่ายรวม ${monthLabel}`}
        icon="north_east"
        iconTone="error"
        value={`-${formatTHB(s.expense)}`}
        valueClassName="text-error"
        footer={`จาก ${s.expenseCount} รายการใช้จ่าย`}
      />
    </section>
  );
}
