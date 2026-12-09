import type { Metadata } from "next";
import { AppVersion } from "@/components/layout/app-version";
import { PageHeader } from "@/components/layout/page-header";
import { CategoryManager } from "@/features/settings/components/category-manager";
import { PaymentMethodsCard } from "@/features/settings/components/payment-methods-card";
import { PreferencesCard } from "@/features/settings/components/preferences-card";
import { ProfileCard } from "@/features/settings/components/profile-card";

export const metadata: Metadata = { title: "หมวดหมู่และตั้งค่า" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader
        title="หมวดหมู่และการตั้งค่าระบบ"
        description="ปรับแต่งหมวดหมู่รายรับ-รายจ่าย ช่องทางชำระเงิน และการแจ้งเตือนส่วนตัว"
      />
      <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-12">
        <div className="lg:col-span-7">
          <CategoryManager />
        </div>
        <div className="flex flex-col gap-gutter-lg lg:col-span-5">
          <ProfileCard />
          <PaymentMethodsCard />
          <PreferencesCard />
          <AppVersion />
        </div>
      </div>
    </>
  );
}
