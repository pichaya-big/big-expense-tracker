import Link from "next/link";
import { Icon } from "@/components/ui/icon";

const actions = [
  { href: "/record", label: "บันทึก", icon: "add" },
  { href: "/analytics", label: "วิเคราะห์", icon: "pie_chart" },
  { href: "/budget", label: "เป้าหมาย", icon: "savings" },
  { href: "/settings", label: "หมวดหมู่", icon: "category" },
];

/** ปุ่มทางลัดวงกลมแบบแอปธนาคาร ไปยังหน้าที่ใช้บ่อย */
export function QuickActions() {
  return (
    <nav aria-label="ทางลัด" className="grid grid-cols-4 gap-gutter-sm">
      {actions.map((a) => (
        <Link
          key={a.href}
          href={a.href}
          className="group flex flex-col items-center gap-gutter-xs rounded-2xl py-gutter-sm font-label text-label-sm text-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="tactile-card-soft flex size-14 items-center justify-center rounded-full border border-outline-variant/40 bg-surface-lowest text-primary transition-transform duration-100 group-active:scale-95">
            <Icon name={a.icon} filled className="text-headline-md" />
          </span>
          <span>{a.label}</span>
        </Link>
      ))}
    </nav>
  );
}
