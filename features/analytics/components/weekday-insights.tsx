"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { useFinance } from "@/features/finance/finance-provider";
import { cn } from "@/lib/cn";
import { formatTHBShort } from "@/lib/format";
import {
  buildInsights,
  hasEnoughExpenses,
  MIN_EXPENSES_FOR_PATTERN,
  monthStats,
  weekdayAverages,
} from "../derive";

const BAR_AREA = 112; // px, tallest bar

export function WeekdayInsights() {
  const { state } = useFinance();

  if (!hasEnoughExpenses(state.transactions)) {
    return (
      <Card as="article" className="h-full">
        <CardHeader title="พฤติกรรมใช้จ่ายรายวัน" description="ค่าเฉลี่ยรายจ่ายในแต่ละวันของสัปดาห์" />
        <p className="py-gutter-lg text-center font-body text-body-sm text-on-surface-variant">
          ต้องมีรายจ่ายอย่างน้อย {MIN_EXPENSES_FOR_PATTERN} รายการ จึงจะวิเคราะห์รูปแบบรายวันได้
        </p>
      </Card>
    );
  }

  const pattern = weekdayAverages(state.transactions);
  const max = Math.max(...pattern.map((d) => d.amount), 1);
  const peak = pattern.find((d) => d.amount === max);
  const insights = buildInsights(state.transactions, monthStats(state.transactions).categoryChange);

  return (
    <Card as="article" className="h-full justify-between gap-gutter-lg">
      <div className="flex flex-col gap-gutter-md">
        <CardHeader
          title="พฤติกรรมใช้จ่ายรายวัน"
          description="ค่าเฉลี่ยรายจ่ายในแต่ละวันของสัปดาห์"
          action={peak && <Badge tone="accent" className="shrink-0 py-1">วัน{peak.label.replace(".", "")}สูงสุด</Badge>}
        />
        <div
          role="img"
          aria-label={`กราฟแท่งรายจ่ายเฉลี่ยรายวัน: ${pattern.map((d) => `${d.label} ${formatTHBShort(d.amount)}`).join(", ")}`}
          className="rounded-md border border-outline-variant/30 bg-surface-low p-gutter-md"
        >
          <div className="grid h-40 grid-cols-7 items-end gap-gutter-sm pt-gutter-md">
            {pattern.map((d) => {
              const isPeak = d.amount === max;
              return (
                <div key={d.label} className="flex h-full flex-col items-center justify-end gap-1.5">
                  <span className={cn("font-mono text-body-sm tabular-nums", isPeak ? "text-primary" : "text-on-surface-variant")}>
                    {formatTHBShort(d.amount)}
                  </span>
                  <div
                    className={cn("w-6 rounded-t-sm", isPeak ? "bg-primary" : "bg-primary-container")}
                    style={{
                      height: `${(d.amount / max) * BAR_AREA * 0.9}px`,
                      opacity: isPeak ? 1 : 0.35 + (d.amount / max) * 0.5,
                    }}
                  />
                  <span className={cn("font-label text-label-sm", isPeak ? "text-primary" : "text-on-surface-variant")}>
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {insights.length > 0 && (
        <div className="flex flex-col gap-gutter-sm">
          <h3 className="font-title text-title-md text-on-surface">สรุปข้อสังเกต</h3>
          {insights.map((item) => {
            const [before, after] = item.text.split(item.highlight);
            const success = item.tone === "success";
            return (
              <div
                key={item.text}
                className={cn(
                  "flex items-start gap-gutter-sm rounded-md border p-gutter-md",
                  success
                    ? "border-success/20 bg-success-container/40"
                    : "border-outline-variant/50 bg-surface-variant/50",
                )}
              >
                <Icon name={item.icon} className={cn("mt-0.5 shrink-0", success ? "text-success" : "text-primary")} />
                <p className="font-body text-body-md text-on-surface">
                  {before}
                  <strong>{item.highlight}</strong>
                  {after}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
