"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { useFinance } from "@/features/finance/finance-provider";
import { AppVersion } from "./app-version";
import { BrandMark } from "./brand-mark";
import { isActive, navSections } from "./nav-items";
import { SignOutButton } from "./sign-out-button";
import { ThemeToggle } from "./theme-toggle";

/** Desktop navigation rail (lg and up). Below lg the MobileNav takes over. */
export function Sidebar() {
  const pathname = usePathname();
  const { profile } = useFinance().state;

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col justify-between gap-gutter-md border-r border-outline-variant/40 bg-surface-low p-gutter-lg lg:flex">
      <div className="flex flex-col gap-gutter-lg">
        <BrandMark />
        {navSections.map((section) => (
          <nav key={section.id} aria-label={section.label} className="flex flex-col gap-gutter-xs">
            <span className="px-gutter-md pb-1 font-label text-label-sm text-on-surface-variant">{section.label}</span>
            {section.items.map((item) => {
              const active = isActive(pathname, item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-gutter-sm rounded-md px-gutter-md py-3 font-label text-label-lg transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    active
                      ? "tactile-card-soft border border-outline-variant/40 bg-surface-lowest text-primary"
                      : "text-on-surface-variant hover:bg-surface-container",
                  )}
                >
                  <Icon name={item.icon} filled={active} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        ))}
      </div>

      <div className="flex flex-col gap-gutter-xs">
      <div className="tactile-card-soft flex items-center gap-gutter-sm rounded-lg border border-outline-variant/40 bg-surface-lowest p-gutter-sm">
        <Avatar name={profile.name} src={profile.avatar} />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-label text-label-sm text-on-surface">
            {profile.name || "ผู้ใช้"}
          </span>
          <span className="truncate font-body text-body-sm text-on-surface-variant">
            แผนการเงินส่วนตัว
          </span>
        </div>
        <ThemeToggle className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
        <SignOutButton />
      </div>
      <AppVersion />
      </div>
    </aside>
  );
}
