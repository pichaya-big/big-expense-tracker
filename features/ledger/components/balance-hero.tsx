"use client";

import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { formatPercent, formatTHB } from "@/lib/format";

interface BalanceHeroProps {
  balance: number;
  income: number;
  expense: number;
  savingsRate: number;
  monthLabel: string;
}

/** การ์ดยอดหลักด้านบนสุด สไตล์แอปธนาคาร: ยอดคงเหลือใหญ่ พร้อมรายรับ-รายจ่ายของเดือนที่เลือก */
export function BalanceHero({ balance, income, expense, savingsRate, monthLabel }: Readonly<BalanceHeroProps>) {
  return (
    <section
      aria-label={`ยอดคงเหลือและสรุปของ${monthLabel}`}
      className="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary-container to-primary p-gutter-lg text-on-primary-container shadow-[0_12px_32px_-12px_rgba(194,65,12,0.45)]"
    >
      <span aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full bg-white/10" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-20 -left-10 size-40 rounded-full bg-white/10" />

      <div className="relative flex flex-col gap-gutter-md">
        <div className="flex items-start justify-between gap-gutter-sm">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="font-body text-body-sm opacity-80">ยอดคงเหลือสุทธิ</span>
            <p className="font-mono text-display-lg-mobile tabular-nums sm:text-display-lg">{formatTHB(balance)}</p>
          </div>
          <Badge className="shrink-0 bg-white/20 text-on-primary-container">
            <Icon name="trending_up" className="text-label-sm" />
            ออมได้ {formatPercent(savingsRate)}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm rounded-2xl bg-white/15 p-gutter-sm">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/20">
              <Icon name="south_west" className="text-title-md" />
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="font-body text-body-sm opacity-80">รายรับ {monthLabel}</span>
              <span className="truncate font-mono text-mono-md tabular-nums">+{formatTHB(income)}</span>
            </div>
          </div>
          <div className="flex items-center gap-gutter-sm rounded-2xl bg-white/15 p-gutter-sm">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/20">
              <Icon name="north_east" className="text-title-md" />
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="font-body text-body-sm opacity-80">รายจ่าย {monthLabel}</span>
              <span className="truncate font-mono text-mono-md tabular-nums">-{formatTHB(expense)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
