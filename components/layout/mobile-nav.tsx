"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { Icon } from "@/components/ui/icon";
import { isActive, navItems } from "./nav-items";

/** Fixed bottom tab bar, visible below the lg breakpoint. */
export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="เมนูหลักมือถือ"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-outline-variant/40 bg-surface-lowest px-gutter-sm py-2 lg:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5 gap-1">
        {navItems.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-md py-1 font-label text-label-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  active ? "text-primary" : "text-on-surface-variant",
                )}
              >
                <Icon name={item.icon} filled={active} />
                <span>{item.shortLabel}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
