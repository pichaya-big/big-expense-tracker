import { cn } from "@/lib/cn";

/**
 * เวอร์ชันของแอป = ชื่อ tag ตอน build (เช่น v0.0.5) ฝังจาก NEXT_PUBLIC_APP_VERSION
 * ตอนรันในเครื่องจะขึ้น "dev"
 */
export function AppVersion({ className }: Readonly<{ className?: string }>) {
  const version = process.env.NEXT_PUBLIC_APP_VERSION || "dev";
  return (
    <p className={cn("text-center font-mono text-label-sm text-on-surface-variant", className)}>
      เวอร์ชัน {version}
    </p>
  );
}
