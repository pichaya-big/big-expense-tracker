"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/field";
import { useFinance } from "@/features/finance/finance-provider";

export function PreferencesCard() {
  const { state, dispatch } = useFinance();
  const [confirming, setConfirming] = useState(false);

  // หมายเหตุ: สกุลเงินและรูปแบบวันที่ยังไม่ได้ใช้จัดรูปแบบ จึงยังไม่แสดงให้ตั้งค่า
  return (
    <Card as="article">
      <CardHeader
        title="การแจ้งเตือน"
        description="เลือกให้แอปแจ้งเตือนเมื่อการใช้จ่ายในหมวดใกล้เต็มงบ"
      />

      <label className="flex cursor-pointer items-center justify-between gap-gutter-sm">
        <span className="font-body text-body-md text-on-surface">แจ้งเตือนเมื่อใช้จ่ายเกิน 80% ของงบ</span>
        <Checkbox
          checked={state.preferences.budgetAlert}
          label="แจ้งเตือนเมื่อใช้จ่ายเกิน 80% ของงบ"
          onChange={(checked) => dispatch({ type: "preferences/update", patch: { budgetAlert: checked } })}
        />
      </label>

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
