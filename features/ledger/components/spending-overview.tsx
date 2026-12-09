"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useFinance } from "@/features/finance/finance-provider";
import { expenseByCategory, summarize } from "@/features/finance/selectors";
import type { Transaction } from "@/features/finance/types";
import { toneVar } from "@/features/finance/tones";
import { buildTrend, hasHistory } from "@/features/analytics/derive";
import { cn } from "@/lib/cn";
import { formatPercent, formatTHB } from "@/lib/format";

const RADIUS = 44;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 3;

function Donut({ segments, centerLabel }: { segments: { color: string; share: number; name: string }[]; centerLabel: string }) {
  // Each arc starts where the previous one ended.
  const starts = segments.map((_, i) =>
    segments.slice(0, i).reduce((sum, s) => sum + (s.share / 100) * CIRCUMFERENCE, 0),
  );
  return (
    <div className="relative flex size-36 items-center justify-center">
      <svg
        viewBox="0 0 120 120"
        role="img"
        aria-label="กราฟโดนัทสัดส่วนรายจ่ายตามหมวด"
        className="donut-3d size-full -rotate-90"
      >
        <circle cx="60" cy="60" r={RADIUS} fill="none" stroke="var(--c-surface-container)" strokeWidth="16" />
        {segments.map((seg, i) => {
          const length = Math.max(0, (seg.share / 100) * CIRCUMFERENCE - (segments.length > 1 ? GAP : 0));
          return (
            <circle
              key={seg.name}
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              stroke={seg.color}
              strokeWidth="16"
              strokeDasharray={`${length} ${CIRCUMFERENCE}`}
              strokeDashoffset={-starts[i]}
            >
              <title>{seg.name}</title>
            </circle>
          );
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-body text-body-sm text-on-surface-variant">ใช้จ่ายไป</span>
        <span className="font-mono text-mono-md tabular-nums text-on-surface">{centerLabel}</span>
      </div>
    </div>
  );
}

/** Ledger sidebar card: category donut + 6-month income/expense mini bars. */
export function SpendingOverview({
  transactions,
  monthLabel,
}: Readonly<{ transactions: Transaction[]; monthLabel: string }>) {
  const { state } = useFinance();
  const summary = summarize(transactions);
  const totals = expenseByCategory(transactions, state.categories);

  const segments = totals.map((t) => ({
    name: t.name,
    share: t.share,
    color: toneVar[t.category?.tone ?? "primary"],
  }));

  // กราฟย้อนหลังแสดงเมื่อมีรายการเก่ากว่า 1 เดือนเท่านั้น
  const showTrend = hasHistory(state.transactions);
  const bars = showTrend ? buildTrend(state.transactions, "6m") : [];
  const max = Math.max(...bars.map((b) => Math.max(b.income, b.expense)), 1);

  return (
    <Card id="analytics" as="article">
      <CardHeader
        title="สัดส่วนรายจ่ายตามหมวด"
        description="เทียบสัดส่วนการใช้จ่ายกับรายรับของเดือนที่เลือก"
        action={<Badge className="shrink-0 py-1">{monthLabel}</Badge>}
      />

      {totals.length === 0 ? (
        <p className="py-gutter-lg text-center font-body text-body-sm text-on-surface-variant">
          ยังไม่มีรายจ่ายในเดือนนี้ — กดบันทึกรายการด่วนด้านบนได้เลย
        </p>
      ) : (
        <div className="grid grid-cols-1 items-center gap-gutter-md sm:grid-cols-12">
          <div className="flex items-center justify-center sm:col-span-4">
            <Donut segments={segments} centerLabel={formatPercent(summary.spendRatio)} />
          </div>
          <ul className="flex flex-col gap-gutter-sm sm:col-span-8">
            {totals.map((t) => {
              const tone = t.category?.tone ?? "primary";
              return (
                <li key={t.name} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-body-sm text-on-surface">{t.name}</span>
                    <span className="whitespace-nowrap font-mono text-mono-md tabular-nums text-on-surface">
                      {formatTHB(t.amount)}{" "}
                      <span className="text-on-surface-variant">({Math.round(t.share)}%)</span>
                    </span>
                  </div>
                  <ProgressBar value={t.share} tone={tone} label={`สัดส่วน ${t.name}`} />
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {showTrend && (
      <div className="flex flex-col gap-gutter-sm border-t border-outline-variant/30 pt-gutter-md">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-sm text-on-surface-variant">แนวโน้มรายรับ-รายจ่าย 6 เดือน</span>
          <div className="flex items-center gap-gutter-sm font-body text-body-sm text-on-surface-variant">
            <span className="inline-flex items-center gap-1"><span className="size-2.5 rounded-full bg-success" />รับ</span>
            <span className="inline-flex items-center gap-1"><span className="size-2.5 rounded-full bg-primary-container" />จ่าย</span>
          </div>
        </div>
        <div className="grid h-24 grid-cols-6 items-end gap-gutter-sm pt-gutter-sm" role="img" aria-label="กราฟแท่งรายรับและรายจ่ายย้อนหลัง 6 เดือน">
          {bars.map((b, i) => {
            const last = i === bars.length - 1;
            return (
              <div key={b.label} className="flex h-full flex-col items-center justify-end gap-1">
                <div className="flex h-16 items-end gap-1">
                  <div className="w-2.5 rounded-t-sm bg-success" style={{ height: `${Math.max(4, (b.income / max) * 100)}%` }} />
                  <div className="w-2.5 rounded-t-sm bg-primary-container" style={{ height: `${Math.max(4, (b.expense / max) * 100)}%` }} />
                </div>
                <span className={cn("font-label text-label-sm", last ? "text-primary" : "text-on-surface-variant")}>{b.label}</span>
              </div>
            );
          })}
        </div>
      </div>
      )}
    </Card>
  );
}
