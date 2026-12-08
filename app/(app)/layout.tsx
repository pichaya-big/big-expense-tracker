import { Suspense, type ReactNode } from "react";
import { MobileHeader } from "@/components/layout/mobile-header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Sidebar } from "@/components/layout/sidebar";
import { FinanceProvider } from "@/features/finance/finance-provider";
import { loadInitialFinance } from "@/features/finance/queries";

/** Reads the ledger at request time (database) and hands it to the client provider. */
async function FinanceData({ children }: { children: ReactNode }) {
  const { state, persist } = await loadInitialFinance();
  return (
    <FinanceProvider initialState={state} persist={persist}>
      {children}
    </FinanceProvider>
  );
}

function PageSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-gutter-lg" aria-busy="true" aria-label="กำลังโหลดข้อมูล">
      <div className="h-10 w-1/3 rounded-xl bg-surface-container" />
      <div className="grid gap-gutter-md sm:grid-cols-3">
        <div className="h-28 rounded-xl bg-surface-container" />
        <div className="h-28 rounded-xl bg-surface-container" />
        <div className="h-28 rounded-xl bg-surface-container" />
      </div>
      <div className="h-72 rounded-xl bg-surface-container" />
    </div>
  );
}

/** Workspace shell: nav rail on desktop, top bar + tab bar on mobile. */
export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="min-h-dvh lg:flex">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <MobileHeader />
          <main className="p-gutter-md pb-28 md:p-gutter-lg lg:p-gutter-xl lg:pb-gutter-xl">
            <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg">
              <Suspense fallback={<PageSkeleton />}>
                <FinanceData>{children}</FinanceData>
              </Suspense>
            </div>
          </main>
        </div>
      </div>
      <MobileNav />
    </>
  );
}
