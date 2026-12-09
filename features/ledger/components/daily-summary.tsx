"use client";

import { useState } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { useFinance } from "@/features/finance/finance-provider";
import { summarize } from "@/features/finance/selectors";
import { cn } from "@/lib/cn";
import { formatTHB } from "@/lib/format";
import {
  formatThaiLongDate,
  isIsoDate,
  parseThaiDate,
  shiftIsoDate,
  todayBangkokIso,
  toIsoDate,
} from "@/lib/thai-date";

const iconButton =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-40";

/** ไม่ให้เลือกวันในอนาคต (ค่า YYYY-MM-DD เทียบกันเป็นข้อความได้เลย) */
function clampToToday(iso: string, today: string): string {
  return iso > today ? today : iso;
}

/** สรุปรายการของวันที่เลือก (ค่าเริ่มต้นคือวันนี้ เลื่อนดูย้อนหลังได้) */
export function DailySummary() {
  const { state } = useFinance();
  const today = todayBangkokIso();
  const [selected, setSelected] = useState(today);

  const items = state.transactions.filter((t) => toIsoDate(parseThaiDate(t.date)) === selected);
  const totals = summarize(items);
  const isToday = selected === today;

  return (
    <Card as="section" aria-label="สรุปรายวัน">
      <CardHeader
        title="สรุปรายวัน"
        description={formatThaiLongDate(selected)}
        action={
          <div className="flex shrink-0 items-center gap-gutter-xs">
            <button
              type="button"
              aria-label="วันก่อนหน้า"
              className={iconButton}
              onClick={() => setSelected(shiftIsoDate(selected, -1))}
            >
              <Icon name="chevron_left" />
            </button>
            <input
              type="date"
              aria-label="เลือกวันที่"
              value={selected}
              max={today}
              onChange={(e) => {
                if (isIsoDate(e.target.value)) setSelected(e.target.value);
              }}
              className="h-9 rounded-md border border-outline-variant/50 bg-surface-lowest px-2 font-mono text-mono-md text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            <button
              type="button"
              aria-label="วันถัดไป"
              className={iconButton}
              disabled={isToday}
              onClick={() => setSelected(clampToToday(shiftIsoDate(selected, 1), today))}
            >
              <Icon name="chevron_right" />
            </button>
            {!isToday && (
              <button
                type="button"
                onClick={() => setSelected(today)}
                className="rounded-full bg-surface-container px-3 py-1 font-label text-label-sm text-on-surface-variant hover:bg-surface-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                วันนี้
              </button>
            )}
          </div>
        }
      />

      <dl className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-3">
        <div className="rounded-md border border-outline-variant/30 bg-surface-low p-gutter-sm">
          <dt className="font-body text-body-sm text-on-surface-variant">รายรับ</dt>
          <dd className="font-mono text-mono-md tabular-nums text-success">+{formatTHB(totals.income)}</dd>
          <dd className="font-body text-body-sm text-on-surface-variant">{totals.incomeCount} รายการ</dd>
        </div>
        <div className="rounded-md border border-outline-variant/30 bg-surface-low p-gutter-sm">
          <dt className="font-body text-body-sm text-on-surface-variant">รายจ่าย</dt>
          <dd className="font-mono text-mono-md tabular-nums text-error">-{formatTHB(totals.expense)}</dd>
          <dd className="font-body text-body-sm text-on-surface-variant">{totals.expenseCount} รายการ</dd>
        </div>
        <div className="rounded-md border border-outline-variant/30 bg-surface-low p-gutter-sm">
          <dt className="font-body text-body-sm text-on-surface-variant">คงเหลือ</dt>
          <dd className="font-mono text-mono-md tabular-nums text-on-surface">{formatTHB(totals.balance)}</dd>
        </div>
      </dl>

      {items.length === 0 ? (
        <p className="py-gutter-md text-center font-body text-body-sm text-on-surface-variant">
          ไม่มีรายการในวันนี้
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-outline-variant/30">
          {items.map((t) => {
            const category = state.categories.find((c) => c.name === t.category && c.type === t.type);
            return (
              <li key={t.id} className="flex items-center gap-gutter-sm py-gutter-sm">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-container text-on-surface-variant">
                  <Icon name={category?.icon ?? "label"} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-label text-label-lg text-on-surface">{t.title}</p>
                  <p className="truncate font-body text-body-sm text-on-surface-variant">
                    {t.category} · {t.method}
                    {t.note ? ` · ${t.note}` : ""}
                  </p>
                </div>
                <span
                  className={cn(
                    "whitespace-nowrap font-mono text-mono-md tabular-nums",
                    t.type === "income" ? "text-success" : "text-error",
                  )}
                >
                  {t.type === "income" ? "+" : "-"}
                  {formatTHB(t.amount)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
