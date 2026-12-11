import type { Metadata } from "next";
import { DashboardView } from "@/features/ledger/components/dashboard-view";

export const metadata: Metadata = { title: "ภาพรวมการเงิน" };

export default function DashboardPage() {
  return <DashboardView />;
}
