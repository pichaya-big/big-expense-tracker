import type { Metadata } from "next";
import { Icon } from "@/components/ui/icon";
import { OnboardingWizard } from "@/features/onboarding/components/onboarding-wizard";

export const metadata: Metadata = { title: "เริ่มต้นใช้งาน" };

const highlights = [
  "จดบันทึกรายการด่วนและแยกหมวดหมู่อัตโนมัติ",
  "วิเคราะห์สัดส่วนรายจ่ายและแจ้งเตือนก่อนเกินงบ",
];

export default function OnboardingPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-gutter-md lg:p-gutter-xl">
      <div className="tactile-card grid w-full max-w-4xl grid-cols-1 items-center gap-gutter-xl rounded-xl border border-outline-variant/40 bg-surface-lowest p-gutter-lg lg:grid-cols-12 lg:p-gutter-xl">
        <div className="flex flex-col gap-gutter-lg lg:col-span-5">
          <div className="flex items-center gap-gutter-sm">
            <div className="badge-3d flex size-10 items-center justify-center rounded-md bg-primary text-on-primary">
              <Icon name="account_balance_wallet" filled className="text-headline-md" />
            </div>
            <span className="font-headline text-headline-md text-on-surface">ตั้งใจ</span>
          </div>

          <div
            aria-hidden="true"
            className="badge-3d flex size-40 items-center justify-center rounded-lg border border-outline-variant/40 bg-surface-variant text-primary"
          >
            <Icon name="savings" filled className="text-[72px]" />
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h1 className="text-balance font-headline text-headline-lg text-on-surface">
              เริ่มต้นจัดการเงินอย่างมีระบบ
            </h1>
            <p className="text-pretty font-body text-body-md text-on-surface-variant">
              ตั้งค่าแผนการเงินส่วนตัวภายใน 1 นาที เพื่อช่วยติดตามรายรับ-รายจ่ายและคำนวณอัตราการออมให้แม่นยำตั้งแต่วันแรก
            </p>
          </div>

          <ul className="flex flex-col gap-gutter-xs">
            {highlights.map((text) => (
              <li key={text} className="flex items-center gap-gutter-sm font-body text-body-sm text-on-surface-variant">
                <Icon name="check_circle" className="text-success" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <OnboardingWizard />
      </div>
    </main>
  );
}
