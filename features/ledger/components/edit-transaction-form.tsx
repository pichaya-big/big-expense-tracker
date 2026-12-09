"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Select, TextInput, fieldClass } from "@/components/ui/field";
import { useFinance } from "@/features/finance/finance-provider";
import type { Transaction, TransactionType } from "@/features/finance/types";
import { cn } from "@/lib/cn";
import { isIsoDate, parseThaiDate, toIsoDate, toThaiDate } from "@/lib/thai-date";

/** ฟอร์มแก้ไขรายการที่บันทึกแล้ว แสดงแทนรายละเอียดในแถวที่ขยาย */
export function EditTransactionForm({ transaction, onDone }: Readonly<{ transaction: Transaction; onDone: () => void }>) {
  const { state, dispatch } = useFinance();
  const [type, setType] = useState<TransactionType>(transaction.type);
  const [amount, setAmount] = useState(String(transaction.amount));
  const [title, setTitle] = useState(transaction.title);
  const [categoryName, setCategoryName] = useState(transaction.category);
  const [methodName, setMethodName] = useState(transaction.method);
  const [date, setDate] = useState(toIsoDate(parseThaiDate(transaction.date)));
  const [note, setNote] = useState(transaction.note);

  const categories = state.categories.filter((c) => c.type === type);
  // ช่องทางที่ถูกปิดไปแล้วยังต้องแสดงถ้ารายการเดิมใช้อยู่ เพื่อไม่ให้ค่าหายตอนแก้
  const methods = state.paymentMethods.filter((m) => m.enabled || m.name === transaction.method);

  const category = categories.some((c) => c.name === categoryName) ? categoryName : (categories[0]?.name ?? "");
  const method = methods.some((m) => m.name === methodName) ? methodName : (methods[0]?.name ?? "");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = parseFloat(amount);
    if (!value || value <= 0 || !title.trim() || !category || !method || !isIsoDate(date)) return;

    dispatch({
      type: "transaction/update",
      transaction: {
        id: transaction.id,
        date: toThaiDate(new Date(`${date}T00:00:00Z`)),
        title: title.trim(),
        category,
        type,
        amount: value,
        method,
        note: note.trim(),
      },
    });
    onDone();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-md">
      <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
        <Field label="ประเภท">
          <Select value={type} onChange={(e) => setType(e.target.value as TransactionType)}>
            <option value="expense">รายจ่าย</option>
            <option value="income">รายรับ</option>
          </Select>
        </Field>
        <Field label="จำนวนเงิน (บาท)">
          <input
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={cn(fieldClass, "font-mono tabular-nums")}
          />
        </Field>
      </div>

      <Field label="ชื่อรายการ">
        <TextInput required value={title} onChange={(e) => setTitle(e.target.value)} />
      </Field>

      <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
        <Field label="วันที่">
          <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={fieldClass} />
        </Field>
        <Field label="หมวดหมู่">
          <Select value={category} onChange={(e) => setCategoryName(e.target.value)}>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
        <Field label="ช่องทางชำระเงิน">
          <Select value={method} onChange={(e) => setMethodName(e.target.value)}>
            {methods.map((m) => (
              <option key={m.id} value={m.name}>
                {m.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="หมายเหตุ">
          <TextInput value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
      </div>

      <div className="flex flex-wrap justify-end gap-gutter-sm">
        <Button type="button" variant="secondary" compact onClick={onDone}>
          ยกเลิก
        </Button>
        <Button type="submit" compact icon="check">
          บันทึกการแก้ไข
        </Button>
      </div>
    </form>
  );
}
