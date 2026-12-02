"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { SearchInput } from "@/components/ui/field";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { useFinance } from "@/features/finance/finance-provider";
import type { TransactionType } from "@/features/finance/types";
import { cn } from "@/lib/cn";
import { LedgerTable } from "./ledger-table";

type TypeFilter = "all" | TransactionType;

const typeOptions: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "ทั้งหมด" },
  { value: "income", label: "รายรับ" },
  { value: "expense", label: "รายจ่าย" },
];

const ALL = "all";

export function LedgerPanel() {
  const { state, dispatch } = useFinance();
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>(ALL);
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.transactions.filter((t) => {
      if (typeFilter !== "all" && t.type !== typeFilter) return false;
      if (categoryFilter !== ALL && t.category !== categoryFilter) return false;
      if (!q) return true;
      return [t.title, t.category, t.method, t.note].some((v) => v.toLowerCase().includes(q));
    });
  }, [state.transactions, typeFilter, categoryFilter, query]);

  return (
    <Card id="ledger" aria-label="ตารางรายการรายรับรายจ่าย">
      <div className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-center">
        <div className="flex items-center gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-on-surface">รายการล่าสุด</h2>
          <span
            aria-label={`${visible.length} รายการ`}
            className="rounded-full bg-surface-container px-2.5 py-0.5 font-mono text-mono-md text-on-surface-variant"
          >
            {visible.length}
          </span>
        </div>
        <SegmentedTabs
          ariaLabel="กรองตามประเภทรายการ"
          options={typeOptions}
          value={typeFilter}
          onChange={setTypeFilter}
        />
      </div>

      <div className="flex flex-col gap-gutter-sm">
        <SearchInput
          aria-label="ค้นหารายการ"
          placeholder="ค้นหาชื่อรายการ, หมายเหตุ หรือช่องทางชำระ..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div role="group" aria-label="กรองตามหมวดหมู่" className="flex flex-wrap items-center gap-gutter-xs">
          {[{ name: ALL, label: "ทุกหมวดหมู่" }, ...state.categories.map((c) => ({ name: c.name, label: c.name }))].map(
            (chip, index) => {
              const active = categoryFilter === chip.name;
              return (
                <button
                  key={`${chip.name}-${index}`}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategoryFilter(chip.name)}
                  className={cn(
                    "rounded-full px-3 py-1 font-label text-label-sm transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    active
                      ? "bg-primary text-on-primary"
                      : "bg-surface-container text-on-surface-variant hover:bg-surface-high",
                  )}
                >
                  {chip.label}
                </button>
              );
            },
          )}
        </div>
      </div>

      {visible.length > 0 ? (
        <LedgerTable
          transactions={visible}
          onRemove={(id) => dispatch({ type: "transaction/remove", id })}
        />
      ) : (
        <div className="flex flex-col items-center gap-gutter-sm py-gutter-xl text-center">
          <Icon name="receipt_long" className="text-display-lg text-on-surface-variant" />
          <p className="font-title text-title-md text-on-surface">ไม่พบรายการที่ตรงกับเงื่อนไข</p>
          <p className="font-body text-body-sm text-on-surface-variant">
            ลองเปลี่ยนคำค้นหา หรือบันทึกรายการใหม่จากกล่องบันทึกรายการด่วนได้เลย
          </p>
        </div>
      )}
    </Card>
  );
}
