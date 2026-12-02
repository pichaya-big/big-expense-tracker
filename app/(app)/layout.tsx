import type { ReactNode } from "react";
import { MobileHeader } from "@/components/layout/mobile-header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Sidebar } from "@/components/layout/sidebar";
import { FinanceProvider } from "@/features/finance/finance-provider";

/** Workspace shell: nav rail on desktop, top bar + tab bar on mobile. */
export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <FinanceProvider>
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
