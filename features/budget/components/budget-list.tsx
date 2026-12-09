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

const MIN = 1000;
const MAX = 15000;
const STEP = 500;

export function BudgetList() {
  const { state, dispatch } = useFinance();
  const rows = budgetRows(state.budgets, currentMonthTransactions(state.transactions), state.categories);
  // การแจ้งเตือนงบ ปิดได้จากหน้าตั้งค่า (budgetAlert)
  const alertOn = state.preferences.budgetAlert;
  const anyNear = alertOn && rows.some((r) => r.nearLimit);

  return (
    <Card id="budget" aria-label="ตั้งค่างบประมาณรายหมวด">
      <CardHeader
        title="งบประมาณแยกตามหมวดหมู่"
        description="เลื่อนปรับเพดานงบประมาณได้ทันที ระบบจะคำนวณยอดคงเหลือให้อัตโนมัติ"
        action={
          alertOn ? (
            <Badge tone={anyNear ? "error" : "success"} className="shrink-0 py-1">
              {anyNear ? "มีหมวดใกล้เต็มงบ" : "อยู่ในเกณฑ์ดี"}
            </Badge>
          ) : undefined
        }
      />

      {rows.length === 0 ? (
        <p className="py-gutter-lg text-center font-body text-body-sm text-on-surface-variant">
          ยังไม่มีงบประมาณ — เพิ่มหมวดรายจ่ายในหน้าตั้งค่าเพื่อกำหนดงบได้เลย
        </p>
      ) : (
        <ul className="flex flex-col gap-gutter-md">
          {rows.map((row) => {
            const tone = row.category?.tone ?? "primary";
            const name = row.budget.category;
            return (
              <li
                key={name}
                className="flex flex-col gap-gutter-sm rounded-md border border-outline-variant/40 bg-surface-low p-gutter-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className={cn("flex size-9 items-center justify-center rounded-full border border-outline-variant/40 bg-surface-lowest", toneText[tone])}>
                      <Icon name={row.category?.icon ?? "label"} />
                    </span>
                    <div className="flex flex-col">
                      <span className="font-title text-title-md text-on-surface">{name}</span>
                      <span className="font-body text-body-sm tabular-nums text-on-surface-variant">
                        ใช้ไป {formatTHB(row.spent)} ({row.percent}%)
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-gutter-sm">
                    <Badge tone={row.nearLimit ? "error" : "success"}>
                      {row.nearLimit ? "ใกล้เต็มงบ" : "ปกติ"}
                    </Badge>
                    <span className="font-mono text-mono-md tabular-nums text-on-surface">
                      {formatTHBShort(row.budget.limit)}
                    </span>
                  </div>
                </div>

                <ProgressBar value={row.percent} tone={tone} label={`การใช้งบ ${name}`} />

                <div className="flex items-center justify-between gap-gutter-md pt-1">
                  <label className="flex flex-1 items-center gap-gutter-sm">
                    <span className="whitespace-nowrap font-label text-label-sm text-on-surface-variant">ปรับงบ:</span>
                    <input
                      type="range"
                      min={MIN}
                      max={MAX}
                      step={STEP}
                      value={Math.min(MAX, Math.max(MIN, row.budget.limit))}
                      aria-label={`ปรับงบประมาณหมวด ${name}`}
                      onChange={(e) =>
                        dispatch({ type: "budget/setLimit", category: name, limit: Number(e.target.value) })
                      }
                      className="w-full cursor-pointer accent-primary"
                    />
                  </label>
                  <span className="whitespace-nowrap font-body text-body-sm tabular-nums text-on-surface-variant">
                    {row.remaining >= 0 ? `คงเหลือ ${formatTHB(row.remaining)}` : `เกิน ${formatTHB(Math.abs(row.remaining))}`}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
