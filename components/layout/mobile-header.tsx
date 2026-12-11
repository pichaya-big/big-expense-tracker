import { BrandMark } from "./brand-mark";
import { SectionSwitch } from "./section-switch";
import { SignOutButton } from "./sign-out-button";
import { ThemeToggle } from "./theme-toggle";

/** Compact top bar shown below lg, where the sidebar is hidden. Includes the section switch. */
export function MobileHeader() {
  return (
    <div className="border-b border-outline-variant/40 bg-surface-low pt-gutter-sm lg:hidden">
      <div className="flex items-center justify-between px-gutter-md pb-gutter-sm">
        <BrandMark subtitle="สมุดบัญชีส่วนตัว" />
        <div className="flex items-center gap-gutter-xs">
          <ThemeToggle />
          <SignOutButton />
        </div>
      </div>
      <SectionSwitch />
    </div>
  );
}
