"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useFinance } from "@/features/finance/finance-provider";
import { budgetRows, currentMonthTransactions } from "@/features/finance/selectors";
import { toneText } from "@/features/finance/tones";
import { cn } from "@/lib/cn";
import { formatTHB, formatTHBShort } from "@/lib/format";
import { monthStats } from "../derive";

export function CategoryComparison() {
  const { state } = useFinance();
  const stats = monthStats(state.transactions);
  const rows = budgetRows(state.budgets, currentMonthTransactions(state.transactions), state.categories).sort(
    (a, b) => b.spent - a.spent,
  );

  return (
    <Card as="article" className="h-full">
      <CardHeader
        title="เปรียบเทียบรายจ่ายตามหมวด"
        description="เทียบกับเดือนก่อนหน้าและงบประมาณที่ตั้งไว้"
        action={
          stats.hasPrevious ? (
            <Badge className="shrink-0 py-1">
              {stats.currentLabel} vs {stats.previousLabel}
            </Badge>
          ) : undefined
        }
      />
      <ul className="flex flex-col gap-gutter-md">
        {rows.map((row) => {
          const tone = row.category?.tone ?? "primary";
          const change = stats.categoryChange.get(row.budget.category);
          return (
            <li
              key={row.budget.category}
              className="flex flex-col gap-gutter-xs rounded-md border border-outline-variant/30 bg-surface-low p-gutter-md"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <span className={cn("flex size-8 items-center justify-center rounded-full border border-outline-variant/40 bg-surface-lowest", toneText[tone])}>
                    <Icon name={row.category?.icon ?? "label"} />
                  </span>
                  <span className="font-title text-title-md text-on-surface">{row.budget.category}</span>
                </div>
                <div className="flex items-center gap-gutter-sm">
                  {change !== undefined && (
                    <Badge tone={change > 0 ? "error" : change < 0 ? "success" : "neutral"} className="px-2">
                      {change > 0 ? "+" : ""}
                      {change}%
                    </Badge>
                  )}
                  <span className="font-mono text-mono-md tabular-nums text-on-surface">{formatTHB(row.spent)}</span>
                </div>
              </div>
              <ProgressBar value={row.percent} tone={tone} label={`ใช้ไปของงบ ${row.budget.category}`} />
              <div className="flex justify-between font-body text-body-sm text-on-surface-variant">
                <span>ใช้ไป {row.percent}% ของงบ</span>
                <span className="tabular-nums">งบที่ตั้งไว้ {formatTHBShort(row.budget.limit)}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
