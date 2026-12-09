"use client";

import { Fragment, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { formatTHB } from "@/lib/format";
import type { Transaction } from "@/features/finance/types";
import { EditTransactionForm } from "./edit-transaction-form";

interface LedgerTableProps {
  transactions: Transaction[];
  onRemove: (id: number) => void;
}

function Amount({ transaction }: { transaction: Transaction }) {
  const income = transaction.type === "income";
  return (
    <span
      className={cn(
        "whitespace-nowrap font-mono text-mono-md tabular-nums",
        income ? "text-success" : "text-error",
      )}
    >
      {income ? "+" : "-"}
      {formatTHB(transaction.amount)}
    </span>
  );
}

function Details({
  transaction,
  onEdit,
  onRemove,
}: {
  transaction: Transaction;
  onEdit: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
      <div className="flex flex-wrap items-center gap-x-gutter-md gap-y-1 font-body text-body-sm text-on-surface-variant">
        <span>
          ช่องทาง: <strong className="text-on-surface">{transaction.method}</strong>
        </span>
        <span>
          หมายเหตุ: <strong className="text-on-surface">{transaction.note || "-"}</strong>
        </span>
      </div>
      <div className="flex items-center gap-gutter-sm">
        <Button variant="secondary" compact icon="edit" onClick={onEdit}>
          แก้ไข
        </Button>
        <Button variant="danger" compact icon="delete" onClick={onRemove}>
          ลบรายการ
        </Button>
      </div>
    </div>
  );
}

/** Table on md+, stacked list on phones. Rows expand to show details; "แก้ไข" swaps in an edit form. */
export function LedgerTable({ transactions, onRemove }: LedgerTableProps) {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  const toggle = (id: number) => {
    setExpandedId((current) => (current === id ? null : id));
    setEditingId(null);
  };
  const remove = (id: number) => {
    setExpandedId(null);
    setEditingId(null);
    onRemove(id);
  };

  const renderExpanded = (t: Transaction) =>
    editingId === t.id ? (
      <EditTransactionForm transaction={t} onDone={() => setEditingId(null)} />
    ) : (
      <Details transaction={t} onEdit={() => setEditingId(t.id)} onRemove={() => remove(t.id)} />
    );

  return (
    <div className="overflow-hidden rounded-md border border-outline-variant/40">
      {/* md+: table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-outline-variant/40 bg-surface-low font-label text-label-sm text-on-surface-variant">
              <th scope="col" className="whitespace-nowrap px-gutter-sm py-3 font-medium">วันที่</th>
              <th scope="col" className="px-gutter-sm py-3 font-medium">รายการ</th>
              <th scope="col" className="whitespace-nowrap px-gutter-sm py-3 font-medium">หมวดหมู่</th>
              <th scope="col" className="whitespace-nowrap px-gutter-sm py-3 text-right font-medium">จำนวนเงิน</th>
              <th scope="col" className="px-gutter-xs py-3"><span className="sr-only">รายละเอียด</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/30">
            {transactions.map((t) => {
              const expanded = expandedId === t.id;
              return (
                <Fragment key={t.id}>
                  <tr
                    onClick={() => toggle(t.id)}
                    className="cursor-pointer transition-colors duration-100 hover:bg-surface-low/60"
                  >
                    <td className="whitespace-nowrap px-gutter-sm py-3.5 font-body text-body-sm text-on-surface-variant">{t.date}</td>
                    <td className="px-gutter-sm py-3.5 font-body text-body-md text-on-surface">{t.title}</td>
                    <td className="whitespace-nowrap px-gutter-sm py-3.5">
                      <Badge tone={t.type === "income" ? "success" : "neutral"} className="py-1">
                        {t.category}
                      </Badge>
                    </td>
                    <td className="px-gutter-sm py-3.5 text-right"><Amount transaction={t} /></td>
                    <td className="px-gutter-xs py-3.5 text-right">
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-label={`ดูรายละเอียด ${t.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggle(t.id);
                        }}
                        className="inline-flex size-8 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <Icon name={expanded ? "expand_less" : "expand_more"} />
                      </button>
                    </td>
                  </tr>
                  {expanded && (
                    <tr className="bg-surface-low/80">
                      <td colSpan={5} className="px-gutter-md py-3">
                        {renderExpanded(t)}
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* <md: list */}
      <ul className="divide-y divide-outline-variant/30 md:hidden">
        {transactions.map((t) => {
          const expanded = expandedId === t.id;
          return (
            <li key={t.id}>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => toggle(t.id)}
                className="flex w-full items-center justify-between gap-gutter-sm px-gutter-md py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
              >
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="truncate font-body text-body-md text-on-surface">{t.title}</span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {t.date} · {t.category}
                  </span>
                </span>
                <Amount transaction={t} />
              </button>
              {expanded && <div className="bg-surface-low/80 px-gutter-md py-3">{renderExpanded(t)}</div>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
