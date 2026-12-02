"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Select, TextInput, fieldClass } from "@/components/ui/field";
import { IconBadge } from "@/components/ui/badge";
import { useFinance } from "@/features/finance/finance-provider";
import type { TransactionType } from "@/features/finance/types";
import { cn } from "@/lib/cn";
import { formatThaiDate } from "@/lib/format";
import { nextId } from "@/lib/id";

export function QuickAddForm() {
  const { state, dispatch } = useFinance();
  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [title, setTitle] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [method, setMethod] = useState("");

  const categories = state.categories.filter((c) => c.type === type);
  const methods = state.paymentMethods.filter((m) => m.enabled);

  // Fall back to the first option when the stored choice is no longer valid
  // (e.g. after switching type or disabling a payment method).
  const category = categories.some((c) => c.name === categoryName)
    ? categoryName
    : (categories[0]?.name ?? "");
  const selectedMethod = methods.some((m) => m.name === method) ? method : (methods[0]?.name ?? "");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = parseFloat(amount);
    if (!value || value <= 0 || !title.trim() || !category) return;

    dispatch({
      type: "transaction/add",
      transaction: {
        id: nextId(),
        date: formatThaiDate(new Date()),
        title: title.trim(),
        category,
        type,
        amount: value,
        method: selectedMethod,
        note: "เพิ่มจากบันทึกรายการด่วน",
      },
    });
    setAmount("");
    setTitle("");
  }

  return (
    <Card as="article">
      <CardHeader
        title="บันทึกรายการด่วน"
        description="เพิ่มรายการใหม่เข้าสมุดบัญชีทันที"
        action={<IconBadge icon="edit_note" tone="primary" className="size-10" />}
      />

      <form onSubmit={onSubmit} className="flex flex-col gap-gutter-md">
        <div
          role="group"
          aria-label="ประเภทรายการ"
          className="tactile-well grid grid-cols-2 rounded-full border border-outline-variant/40 bg-surface-low p-1"
        >
          {(
            [
              ["expense", "รายจ่าย", "bg-error text-on-error"],
              ["income", "รายรับ", "bg-success text-on-success"],
            ] as const
          ).map(([value, label, activeClass]) => (
            <button
              key={value}
              type="button"
              aria-pressed={type === value}
              onClick={() => setType(value)}
              className={cn(
                "rounded-full py-2 font-label text-label-lg transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                type === value
                  ? cn("tactile-card-soft", activeClass)
                  : "text-on-surface-variant hover:text-on-surface",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <Field label="จำนวนเงิน (บาท)">
          <div className="relative flex items-center">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-4 font-mono text-mono-lg text-on-surface-variant"
            >
              ฿
            </span>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              required
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={cn(fieldClass, "py-3 pl-10 font-mono text-mono-lg tabular-nums")}
            />
          </div>
        </Field>

        <Field label="ชื่อรายการ">
          <TextInput
            required
            placeholder="เช่น ค่ากาแฟ, ค่าทางด่วน, เงินเดือน"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </Field>

        <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
          <Field label="หมวดหมู่">
            <Select value={category} onChange={(e) => setCategoryName(e.target.value)}>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="ช่องทางชำระเงิน">
            <Select value={selectedMethod} onChange={(e) => setMethod(e.target.value)}>
              {methods.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Button type="submit" icon="add_circle" fullWidth>
          บันทึกรายการ
        </Button>
      </form>
    </Card>
  );
}
