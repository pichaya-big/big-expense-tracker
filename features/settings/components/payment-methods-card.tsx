"use client";

import { IconBadge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { useFinance } from "@/features/finance/finance-provider";
import { toneText } from "@/features/finance/tones";
import { cn } from "@/lib/cn";

export function PaymentMethodsCard() {
  const { state, dispatch } = useFinance();

  return (
    <Card as="article">
      <CardHeader
        title="ช่องทางชำระเงิน"
        description="เปิด-ปิดบัญชีที่แสดงในหน้าบันทึกรายการ"
        action={<IconBadge icon="credit_card" tone="primary" className="size-10" />}
      />
      <ul className="flex flex-col gap-gutter-sm">
        {state.paymentMethods.map((m) => (
          <li key={m.id}>
            <label className="flex cursor-pointer items-center justify-between rounded-md border border-outline-variant/30 bg-surface-low p-gutter-md">
              <span className="flex items-center gap-gutter-sm">
                <Icon name={m.icon} className={cn(toneText[m.tone])} />
                <span className="font-title text-title-md text-on-surface">{m.name}</span>
              </span>
              <Checkbox
                checked={m.enabled}
                label={`เปิดใช้งาน ${m.name}`}
                onChange={() => dispatch({ type: "paymentMethod/toggle", id: m.id })}
              />
            </label>
          </li>
        ))}
      </ul>
    </Card>
  );
}
