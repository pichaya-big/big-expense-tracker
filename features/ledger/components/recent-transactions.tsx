"use client";

import Link from "next/link";
import { Card, CardHeader } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { useFinance } from "@/features/finance/finance-provider";
import type { Transaction } from "@/features/finance/types";
import { toneText } from "@/features/finance/tones";
import { formatTHB } from "@/lib/format";

const LIMIT = 5;

/** รายการล่าสุดของเดือนที่เลือก แสดงเป็นลิสต์แบบแอปธนาคาร */
export function RecentTransactions({ transactions }: Readonly<{ transactions: Transaction[] }>) {
  const { state } = useFinance();
  const recent = transactions.slice(0, LIMIT);

  return (
    <Card as="article">
      <CardHeader
        title="รายการล่าสุด"
        action={
          <Link href="/record" className="font-label text-label-lg text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            ดูทั้งหมด
          </Link>
        }
      />

      {recent.length === 0 ? (
        <p className="py-gutter-lg text-center font-body text-body-sm text-on-surface-variant">
          ยังไม่มีรายการในเดือนนี้ — กดปุ่มบันทึกด้านบนเพื่อเริ่มได้เลย
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-outline-variant/30">
          {recent.map((t) => {
            const category = state.categories.find((c) => c.name === t.category && c.type === t.type);
            const tone = category?.tone ?? "primary";
            const income = t.type === "income";
            return (
              <li key={t.id} className="flex items-center gap-gutter-md py-gutter-sm">
                <span className={`flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-container ${toneText[tone]}`}>
                  <Icon name={category?.icon ?? "receipt_long"} filled className="text-title-md" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-label text-label-lg text-on-surface">{t.title || t.category}</span>
                  <span className="truncate font-body text-body-sm text-on-surface-variant">
                    {t.category} · {t.date}
                  </span>
                </div>
                <span
                  className={`whitespace-nowrap font-mono text-mono-md tabular-nums ${income ? "text-success" : "text-error"}`}
                >
                  {income ? "+" : "-"}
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
