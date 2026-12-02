import { cn } from "@/lib/cn";
import { Icon } from "@/components/ui/icon";

interface BrandMarkProps {
  subtitle?: string;
  className?: string;
}

export function BrandMark({ subtitle = "บัญชีส่วนตัว", className }: BrandMarkProps) {
  return (
    <div className={cn("flex items-center gap-gutter-sm px-gutter-xs", className)}>
      <div className="badge-3d flex size-10 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary">
        <Icon name="account_balance_wallet" filled className="text-headline-md" />
      </div>
      <div className="flex flex-col">
        <span className="font-headline text-title-md text-on-surface">ตั้งใจ</span>
        <span className="font-body text-body-sm text-on-surface-variant">{subtitle}</span>
      </div>
    </div>
  );
}
