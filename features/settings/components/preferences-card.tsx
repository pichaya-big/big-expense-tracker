"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Checkbox, Field, Select } from "@/components/ui/field";
import { useFinance } from "@/features/finance/finance-provider";
import type { Preferences } from "@/features/finance/types";

export function PreferencesCard() {
  const { state, dispatch } = useFinance();
  const prefs = state.preferences;
  const [confirming, setConfirming] = useState(false);

  const update = (patch: Partial<Preferences>) => dispatch({ type: "preferences/update", patch });

  return (
    <Card as="article">
      <CardHeader
        title="การแจ้งเตือนและรูปแบบข้อมูล"
        description="ตั้งค่าสกุลเงินและการแจ้งเตือนงบประมาณ"
      />

      <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
        <Field label="สกุลเงินหลัก">
          <Select value={prefs.currency} onChange={(e) => update({ currency: e.target.value as Preferences["currency"] })}>
            <option value="THB">THB (฿ บาท)</option>
            <option value="USD">USD ($ ดอลลาร์)</option>
          </Select>
        </Field>
        <Field label="รูปแบบวันที่">
          <Select value={prefs.dateFormat} onChange={(e) => update({ dateFormat: e.target.value as Preferences["dateFormat"] })}>
            <option value="TH">1 ธ.ค. 69 (พ.ศ.)</option>
            <option value="EN">1 Dec 2026 (ค.ศ.)</option>
          </Select>
        </Field>
      </div>

      <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
        {(
          [
            ["budgetAlert", "แจ้งเตือนเมื่อใช้จ่ายเกิน 80% ของงบ"],
            ["weeklySummary", "สรุปยอดรายรับ-รายจ่ายทุกวันอาทิตย์"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex cursor-pointer items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-md text-on-surface">{label}</span>
            <Checkbox checked={prefs[key]} label={label} onChange={(checked) => update({ [key]: checked })} />
          </label>
        ))}
      </div>

      <div className="flex flex-col gap-gutter-sm border-t border-outline-variant/30 pt-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="font-body text-body-sm text-on-surface-variant">
            รีเซ็ตข้อมูลบัญชีกลับเป็นค่าเริ่มต้น
          </span>
          {!confirming && (
            <Button variant="danger" compact onClick={() => setConfirming(true)}>
              ล้างข้อมูลทั้งหมด
            </Button>
          )}
        </div>
        {confirming && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-gutter-sm rounded-md bg-error-container p-gutter-md">
            <p className="font-body text-body-sm text-on-error-container">
              รายการและเป้าหมายออมทั้งหมดจะถูกลบ และไม่สามารถกู้คืนได้ ยืนยันหรือไม่?
            </p>
            <div className="flex gap-gutter-sm">
              <Button variant="secondary" compact onClick={() => setConfirming(false)}>
                ยกเลิก
              </Button>
              <Button
                variant="primary"
                compact
                onClick={() => {
                  dispatch({ type: "reset" });
                  setConfirming(false);
                }}
              >
                ยืนยันล้างข้อมูล
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
