"use client";

import { useState, type FormEvent } from "react";
import { IconBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, NumberInput, TextInput, fieldClass } from "@/components/ui/field";
import { useFinance } from "@/features/finance/finance-provider";
import { nextId } from "@/lib/id";
import { shiftIsoDate, todayBangkokIso, toThaiMonthYear } from "@/lib/thai-date";

export function AddGoalForm() {
  const { dispatch } = useFinance();
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [initial, setInitial] = useState("0");
  // ค่าเริ่มต้นคือ 1 ปีข้างหน้า รูปแบบ "YYYY-MM"
  const [deadline, setDeadline] = useState(() => shiftIsoDate(todayBangkokIso(), 365).slice(0, 7));

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const targetValue = Number(target);
    const initialValue = Number(initial) || 0;
    if (!title.trim() || !targetValue || targetValue <= 0 || !/^\d{4}-\d{2}$/.test(deadline)) return;
    const [year, month] = deadline.split("-").map(Number);

    dispatch({
      type: "goal/add",
      goal: {
        id: nextId(),
        title: title.trim(),
        saved: Math.min(targetValue, Math.max(0, initialValue)),
        target: targetValue,
        deadline: toThaiMonthYear(new Date(Date.UTC(year, month - 1, 1))),
      },
    });
    setTitle("");
    setTarget("");
    setInitial("0");
  }

  return (
    <Card as="article">
      <CardHeader
        title="สร้างเป้าหมายออมเงินใหม่"
        description="ตั้งเป้าหมายระยะสั้นหรือระยะยาวที่ต้องการ"
        action={<IconBadge icon="add_task" tone="primary" className="size-10" />}
      />
      <form onSubmit={onSubmit} className="flex flex-col gap-gutter-md">
        <Field label="ชื่อเป้าหมาย">
          <TextInput
            required
            placeholder="เช่น กองทุนสำรอง, ซื้อกล้องใหม่"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </Field>
        <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
          <Field label="ยอดเป้าหมาย (บาท)">
            <NumberInput required min={500} step={100} placeholder="50000" value={target} onChange={(e) => setTarget(e.target.value)} />
          </Field>
          <Field label="เงินออมตั้งต้น (บาท)">
            <NumberInput min={0} step={100} value={initial} onChange={(e) => setInitial(e.target.value)} />
          </Field>
        </div>
        <Field label="เป้าหมายสำเร็จภายในเดือน">
          <input
            type="month"
            required
            value={deadline}
            onChange={(e) => {
              if (/^\d{4}-\d{2}$/.test(e.target.value)) setDeadline(e.target.value);
            }}
            className={fieldClass}
          />
        </Field>
        <Button type="submit" icon="add_circle" fullWidth>
          เพิ่มเป้าหมายการออม
        </Button>
      </form>
    </Card>
  );
}
