"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, TextInput } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { useFinance } from "@/features/finance/finance-provider";
import { countByCategory } from "@/features/finance/selectors";
import { toneText } from "@/features/finance/tones";
import type { TransactionType } from "@/features/finance/types";
import { cn } from "@/lib/cn";
import { nextId } from "@/lib/id";

const tabs: { value: TransactionType; label: string }[] = [
  { value: "expense", label: "หมวดรายจ่าย" },
  { value: "income", label: "หมวดรายรับ" },
];

export function CategoryManager() {
  const { state, dispatch } = useFinance();
  const [tab, setTab] = useState<TransactionType>("expense");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const items = state.categories.filter((c) => c.type === tab);
  const counts = countByCategory(state.transactions);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    if (items.some((c) => c.name === trimmed)) {
      setError(`มีหมวดหมู่ "${trimmed}" อยู่แล้ว`);
      return;
    }
    dispatch({
      type: "category/add",
      category: {
        id: nextId(),
        name: trimmed,
        type: tab,
        icon: tab === "expense" ? "label" : "attach_money",
        tone: tab === "expense" ? "primary" : "success",
      },
    });
    setName("");
    setError("");
  }

  return (
    <Card id="settings" aria-label="จัดการหมวดหมู่รายรับรายจ่าย">
      <CardHeader
        title="หมวดหมู่รายการ"
        description="เพิ่มหรือจัดการหมวดหมู่สำหรับจัดกลุ่มรายรับและรายจ่าย"
        action={
          <SegmentedTabs
            ariaLabel="ประเภทหมวดหมู่"
            options={tabs}
            value={tab}
            onChange={(value) => {
              setTab(value);
              setError("");
            }}
          />
        }
      />

      <ul className="flex flex-col gap-gutter-sm">
        {items.map((c) => (
          <li
            key={c.id}
            className="flex items-center justify-between gap-gutter-sm rounded-md border border-outline-variant/40 bg-surface-low p-gutter-md"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className={cn("flex size-9 items-center justify-center rounded-full border border-outline-variant/40 bg-surface-lowest", toneText[c.tone])}>
                <Icon name={c.icon} />
              </span>
              <div className="flex flex-col">
                <span className="font-title text-title-md text-on-surface">{c.name}</span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  {counts.get(c.name) ?? 0} รายการในเดือนนี้
                </span>
              </div>
            </div>
            <button
              type="button"
              aria-label={`ลบหมวดหมู่ ${c.name}`}
              onClick={() => dispatch({ type: "category/remove", id: c.id })}
              className="inline-flex size-8 items-center justify-center rounded-full text-on-surface-variant transition-colors duration-100 hover:bg-error-container hover:text-on-error-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Icon name="delete" />
            </button>
          </li>
        ))}
        {items.length === 0 && (
          <li className="py-gutter-md text-center font-body text-body-sm text-on-surface-variant">
            ยังไม่มีหมวดหมู่ — เพิ่มหมวดแรกได้จากช่องด้านล่าง
          </li>
        )}
      </ul>

      <form
        onSubmit={onSubmit}
        className="flex flex-col items-stretch gap-gutter-sm border-t border-outline-variant/30 pt-gutter-md sm:flex-row sm:items-end"
      >
        <Field label="เพิ่มหมวดหมู่ใหม่" className="flex-1">
          <TextInput
            required
            placeholder="เช่น สุขภาพ, สัตว์เลี้ยง, โบนัส"
            value={name}
            aria-invalid={Boolean(error)}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
          />
          {error && (
            <span role="alert" className="font-body text-body-sm text-error">
              {error}
            </span>
          )}
        </Field>
        <Button type="submit" icon="add_circle" className="shrink-0">
          เพิ่มหมวดหมู่
        </Button>
      </form>
    </Card>
  );
}
