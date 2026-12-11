"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { navSections, sectionOf } from "./nav-items";

/** ปุ่มสลับหมวด (การเงิน | ออกกำลังกาย) บนมือถือ */
export function SectionSwitch() {
  const pathname = usePathname();
  const current = sectionOf(pathname);

  return (
    <nav aria-label="เลือกหมวด" className="flex gap-gutter-xs px-gutter-md pb-gutter-sm">
      {navSections.map((section) => {
        const active = section.id === current.id;
        return (
          <Link
            key={section.id}
            href={section.homeHref}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex-1 rounded-full px-gutter-md py-1.5 text-center font-label text-label-lg transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              active
                ? "tactile-card-soft border border-outline-variant/40 bg-surface-lowest text-primary"
                : "text-on-surface-variant hover:bg-surface-container",
            )}
          >
            {section.label}
          </Link>
        );
      })}
    </nav>
  );
}
