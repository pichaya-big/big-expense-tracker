export interface NavItem {
  href: string;
  label: string;
  /** Shorter label for the mobile bottom bar. */
  shortLabel: string;
  icon: string;
}

export const navItems: NavItem[] = [
  { href: "/", label: "ภาพรวมการเงิน", shortLabel: "ภาพรวม", icon: "dashboard" },
  { href: "/record", label: "บันทึกรายการ", shortLabel: "บันทึก", icon: "receipt_long" },
  { href: "/analytics", label: "วิเคราะห์รายเดือน", shortLabel: "วิเคราะห์", icon: "pie_chart" },
  { href: "/budget", label: "เป้าหมายการออม", shortLabel: "เป้าหมาย", icon: "savings" },
  { href: "/settings", label: "หมวดหมู่และตั้งค่า", shortLabel: "ตั้งค่า", icon: "settings" },
];

export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
