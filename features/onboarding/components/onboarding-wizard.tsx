"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, buttonStyles } from "@/components/ui/button";
import { Field, NumberInput } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

const suggestedCategories = [
  "อาหารและเครื่องดื่ม",
  "เดินทาง",
  "บิลและที่พัก",
  "ช้อปปิ้ง",
  "สุขภาพ",
  "ท่องเที่ยว",
];

/** Two-step setup panel. Choices are not persisted yet — it is a guided intro. */
export function OnboardingWizard() {
  const [step, setStep] = useState<1 | 2>(1);
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(suggestedCategories.slice(0, 4)),
  );

  function toggle(name: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-gutter-lg rounded-lg border border-outline-variant/40 bg-surface-low p-gutter-lg lg:col-span-7">
      <div className="flex items-center justify-between gap-gutter-sm">
        <span aria-live="polite" className="rounded-full bg-primary px-3 py-1 font-label text-label-sm text-on-primary">
          ขั้นตอนที่ {step} จาก 2
        </span>
        <Link href="/" className="font-label text-label-sm text-on-surface-variant hover:text-primary">
          ข้ามขั้นตอนนี้
        </Link>
      </div>

      {step === 1 ? (
        <div className="flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">ตั้งค่ารายรับและงบประมาณเริ่มต้น</h2>
            <p className="font-body text-body-sm text-on-surface-variant">ข้อมูลนี้ใช้สำหรับคำนวณอัตราการออมในหน้าวิเคราะห์</p>
          </div>
          <Field label="รายรับต่อเดือนโดยประมาณ (บาท)">
            <NumberInput defaultValue={58500} min={0} className="bg-surface-lowest py-3 text-mono-lg" />
          </Field>
          <Field label="งบประมาณใช้จ่ายรายเดือน (บาท)">
            <NumberInput defaultValue={16000} min={0} className="bg-surface-lowest py-3 text-mono-lg" />
          </Field>
          <Button icon="arrow_forward" iconPosition="end" fullWidth onClick={() => setStep(2)}>
            ถัดไป: เลือกหมวดหมู่ที่ใช้ประจำ
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">เลือกหมวดหมู่ที่ใช้ประจำ</h2>
            <p className="font-body text-body-sm text-on-surface-variant">เลือกหมวดหมู่ที่ต้องการแสดงในกล่องบันทึกรายการด่วน</p>
          </div>
          <div role="group" aria-label="หมวดหมู่ที่ใช้ประจำ" className="flex flex-wrap gap-gutter-sm">
            {suggestedCategories.map((name) => {
              const on = selected.has(name);
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(name)}
                  className={cn(
                    "rounded-full px-4 py-2 font-label text-label-lg transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    on
                      ? "bg-primary text-on-primary"
                      : "border border-outline-variant bg-surface-lowest text-on-surface",
                  )}
                >
                  {name}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-gutter-sm pt-gutter-sm">
            <Button variant="secondary" onClick={() => setStep(1)}>
              ย้อนกลับ
            </Button>
            <Link href="/" className={buttonStyles({ className: "flex-1" })}>
              <span>เริ่มใช้งานสมุดบัญชี</span>
              <Icon name="check_circle" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
