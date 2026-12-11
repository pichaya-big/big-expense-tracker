"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { IconBadge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { Checkbox, Field, TextInput } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { IconPicker } from "@/components/ui/icon-picker";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { useFinance } from "@/features/finance/finance-provider";
import { PAYMENT_ICONS } from "@/features/finance/payment-icons";
import { toneText } from "@/features/finance/tones";
import type { Tone } from "@/features/finance/types";
import { cn } from "@/lib/cn";
import { nextId } from "@/lib/id";

const MAX_NAME_LENGTH = 50;

const toneOptions: { value: Tone; label: string }[] = [
  { value: "primary", label: "ส้ม" },
  { value: "success", label: "เขียว" },
  { value: "tertiary", label: "น้ำเงิน" },
  { value: "warning", label: "เหลือง" },
];

export function PaymentMethodsCard() {
  const { state, dispatch } = useFinance();
  const [name, setName] = useState("");
  const [icon, setIcon] = useState<string>(PAYMENT_ICONS[0].name);
  const [tone, setTone] = useState<Tone>("primary");
  const [error, setError] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    if (state.paymentMethods.some((m) => m.name === trimmed)) {
      setError(`มีช่องทาง "${trimmed}" อยู่แล้ว`);
      return;
    }
    dispatch({
      type: "paymentMethod/add",
      method: { id: nextId(), name: trimmed, icon, tone, enabled: true },
    });
    setName("");
    setError("");
  }

  return (
    <Card as="article">
      <CardHeader
        title="ช่องทางชำระเงิน"
        description="เปิด-ปิดบัญชีที่แสดงในหน้าบันทึกรายการ หรือเพิ่มช่องทางใหม่เองได้"
        action={<IconBadge icon="credit_card" tone="primary" className="size-10" />}
      />

      <ul className="flex flex-col gap-gutter-sm">
        {state.paymentMethods.map((m) => {
          const used = state.transactions.filter((t) => t.method === m.name).length;
          return (
            <li key={m.id} className="flex items-center gap-gutter-sm">
              <label className="flex min-w-0 flex-1 cursor-pointer items-center justify-between rounded-md border border-outline-variant/30 bg-surface-low p-gutter-md">
                <span className="flex min-w-0 items-center gap-gutter-sm">
                  <Icon name={m.icon} className={cn(toneText[m.tone])} />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-title text-title-md text-on-surface">{m.name}</span>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {used > 0 ? `ใช้อยู่ ${used} รายการ` : "ยังไม่มีรายการ"}
                    </span>
                  </span>
                </span>
                <Checkbox
                  checked={m.enabled}
                  label={`เปิดใช้งาน ${m.name}`}
                  onChange={() => dispatch({ type: "paymentMethod/toggle", id: m.id })}
                />
              </label>
              <button
                type="button"
                disabled={used > 0}
                aria-label={`ลบช่องทาง ${m.name}`}
                title={used > 0 ? "ลบไม่ได้เพราะมีรายการใช้งานอยู่" : "ลบช่องทาง"}
                onClick={() => dispatch({ type: "paymentMethod/remove", id: m.id })}
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition-colors duration-100 hover:bg-error-container hover:text-on-error-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-40"
              >
                <Icon name="delete" />
              </button>
            </li>
          );
        })}
      </ul>

      <form onSubmit={onSubmit} className="flex flex-col gap-gutter-md border-t border-outline-variant/30 pt-gutter-md">
        <Field label="เพิ่มช่องทางใหม่">
          <TextInput
            required
            maxLength={MAX_NAME_LENGTH}
            placeholder="เช่น TrueMoney, ธนาคารกสิกร"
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

        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">เลือกไอคอน</span>
          <IconPicker
            label="เลือกไอคอนช่องทางชำระเงิน"
            options={PAYMENT_ICONS}
            value={icon}
            onChange={setIcon}
            tone={tone}
          />
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">เลือกสี</span>
          <SegmentedTabs ariaLabel="เลือกสีช่องทางชำระเงิน" options={toneOptions} value={tone} onChange={setTone} />
        </div>

        <Button type="submit" icon="add_circle" className="self-end">
          เพิ่มช่องทาง
        </Button>
      </form>
    </Card>
  );
}
