export interface NavItem {
  href: string;
  label: string;
  /** Shorter label for the mobile bottom bar. */
  shortLabel: string;
  icon: string;
  /** true = เปิดเฉพาะเมื่อ path ตรงทุกตัวอักษร (ใช้กับหน้าแรกของหมวด ไม่ให้ไปติดกับหน้าลูก) */
  exact?: boolean;
}

export interface NavSection {
  id: "finance" | "fitness";
  /** ชื่อหมวดที่แสดงในเมนูและตัวสลับหมวดบนมือถือ */
  label: string;
  /** หน้าแรกของหมวด (ปุ่มสลับหมวดจะพาไปที่นี่) */
  homeHref: string;
  items: NavItem[];
}

export const navSections: NavSection[] = [
  {
    id: "finance",
    label: "การเงิน",
    homeHref: "/",
    items: [
      { href: "/", label: "ภาพรวมการเงิน", shortLabel: "ภาพรวม", icon: "dashboard", exact: true },
      { href: "/record", label: "บันทึกรายการ", shortLabel: "บันทึก", icon: "receipt_long" },
      { href: "/analytics", label: "วิเคราะห์รายเดือน", shortLabel: "วิเคราะห์", icon: "pie_chart" },
      { href: "/budget", label: "เป้าหมายการออม", shortLabel: "เป้าหมาย", icon: "savings" },
      { href: "/settings", label: "หมวดหมู่และตั้งค่า", shortLabel: "ตั้งค่า", icon: "settings" },
    ],
  },
  {
    id: "fitness",
    label: "ออกกำลังกาย",
    homeHref: "/fitness",
    items: [
      { href: "/fitness", label: "บันทึกวันนี้", shortLabel: "บันทึก", icon: "directions_run", exact: true },
      { href: "/fitness/summary", label: "สรุปรายเดือน", shortLabel: "สรุป", icon: "bar_chart" },
    ],
  },
];

export function isActive(pathname: string, item: NavItem): boolean {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/** หมวดที่หน้าปัจจุบันอยู่ (ถ้าไม่ตรงกับหมวดไหนเลย ใช้หมวดการเงิน) */
export function sectionOf(pathname: string): NavSection {
  return navSections.find((s) => s.items.some((i) => isActive(pathname, i))) ?? navSections[0];
}
