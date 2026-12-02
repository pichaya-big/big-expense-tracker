import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Card } from "./card";
import { IconBadge } from "./badge";

interface StatCardProps {
  label: string;
  icon: string;
  iconTone?: "success" | "error" | "neutral";
  value: ReactNode;
  /** Text colour class for the value, e.g. "text-success". */
  valueClassName?: string;
  /** Use the display face instead of mono (for category names). */
  textValue?: boolean;
  footer?: ReactNode;
}

/** KPI tile: label + icon chip on top, big figure, small footnote. */
export function StatCard({
  label,
  icon,
  iconTone = "neutral",
  value,
  valueClassName,
  textValue,
  footer,
}: StatCardProps) {
  return (
    <Card as="article" className="h-full justify-between gap-gutter-sm">
      <header className="flex items-center justify-between gap-gutter-sm">
        <span className="font-title text-title-md text-on-surface-variant">{label}</span>
        <IconBadge icon={icon} tone={iconTone} />
      </header>
      <div className="flex flex-col gap-gutter-xs">
        <p
          className={cn(
            textValue ? "font-headline text-headline-md" : "font-mono text-mono-lg tabular-nums",
            "text-on-surface",
            valueClassName,
          )}
        >
          {value}
        </p>
        {footer && (
          <div className="font-body text-body-sm text-on-surface-variant tabular-nums">{footer}</div>
        )}
      </div>
    </Card>
  );
}
