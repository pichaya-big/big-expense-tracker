import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { MobileHeader } from "@/components/layout/mobile-header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Sidebar } from "@/components/layout/sidebar";
import { FinanceProvider } from "@/features/finance/finance-provider";
import { isDatabaseConfigured, loadInitialFinance } from "@/features/finance/queries";
import { requireUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/server";

/** Reads the ledger at request time (database) and renders the whole workspace inside the client provider. */
async function FinanceData({ children }: { children: ReactNode }) {
  // ทุกอย่างด้านล่าง (ตรวจ session, อ่าน DB) ต้องทำตอน request จริงเท่านั้น
  // supabase-js เรียก Date.now() เช็กอายุ token ซึ่งห้ามเกิดตอน prerender
  await connection();
  // ระบบส่วนตัว: ถ้ามี DB หรือ Supabase ต้องล็อกอินก่อน (ถ้ามี DB แต่ไม่ได้ตั้งค่า Supabase จะ throw = ปิดไว้ ไม่เปิดโล่ง)
  // โหมดสาธิตที่ไม่มีทั้งสองอย่างข้ามไปได้ เพราะเป็นแค่ข้อมูลตัวอย่างในหน่วยความจำ
  if (isDatabaseConfigured() || isSupabaseConfigured()) await requireUser();
  const { state, persist } = await loadInitialFinance();
  // Sidebar อยู่ใน provider ด้วย เพราะแสดงชื่อ/รูปโปรไฟล์ที่แก้ได้จากหน้าตั้งค่า
  return (
    <FinanceProvider initialState={state} persist={persist}>
      <div className="min-h-dvh lg:flex">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <MobileHeader />
          <main className="p-gutter-md pb-28 md:p-gutter-lg lg:p-gutter-xl lg:pb-gutter-xl">
            <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg">{children}</div>
          </main>
        </div>
      </div>
      <MobileNav />
    </FinanceProvider>
  );
}

/** โครงเปล่าที่แสดงระหว่างรอตรวจ session และโหลดข้อมูลจาก DB */
function WorkspaceSkeleton() {
  return (
    <div className="min-h-dvh animate-pulse lg:flex" aria-busy="true" aria-label="กำลังโหลดข้อมูล">
      <div className="hidden w-64 shrink-0 border-r border-outline-variant/40 bg-surface-low lg:block" />
      <div className="min-w-0 flex-1 p-gutter-md md:p-gutter-lg lg:p-gutter-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg">
          <div className="h-10 w-1/3 rounded-xl bg-surface-container" />
          <div className="grid gap-gutter-md sm:grid-cols-3">
            <div className="h-28 rounded-xl bg-surface-container" />
            <div className="h-28 rounded-xl bg-surface-container" />
            <div className="h-28 rounded-xl bg-surface-container" />
          </div>
          <div className="h-72 rounded-xl bg-surface-container" />
        </div>
      </div>
    </div>
  );
}

/** Workspace shell: nav rail on desktop, top bar + tab bar on mobile. */
export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<WorkspaceSkeleton />}>
      <FinanceData>{children}</FinanceData>
    </Suspense>
  );
}
