import { BrandMark } from "./brand-mark";
import { SignOutButton } from "./sign-out-button";
import { ThemeToggle } from "./theme-toggle";

/** Compact top bar shown below lg, where the sidebar is hidden. */
export function MobileHeader() {
  return (
    <div className="flex items-center justify-between border-b border-outline-variant/40 bg-surface-low px-gutter-md py-gutter-sm lg:hidden">
      <BrandMark subtitle="สมุดบัญชีส่วนตัว" />
      <div className="flex items-center gap-gutter-xs">
        <ThemeToggle />
        <SignOutButton />
      </div>
    </div>
  );
}
