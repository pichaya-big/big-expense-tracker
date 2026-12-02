import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

export type BadgeTone = "neutral" | "success" | "error" | "accent";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-surface-container text-on-surface-variant",
  success: "bg-success-container text-on-success-container",
  error: "bg-error-container text-on-error-container",
  accent: "bg-surface-variant text-on-surface-variant",
};

interface BadgeProps {
  tone?: BadgeTone;
  icon?: string;
  /** Use the monospace face for counts and percentages. */
  mono?: boolean;
  className?: string;
  children: ReactNode;
}

export function Badge({ tone = "neutral", icon, mono, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5",
        mono ? "font-mono text-mono-md tabular-nums" : "font-label text-label-sm",
        tones[tone],
        className,
      )}
    >
      {icon && <Icon name={icon} className="text-body-sm" />}
      {children}
    </span>
  );
}

interface IconBadgeProps {
  icon: string;
  tone?: "success" | "error" | "neutral" | "primary";
  className?: string;
}

const iconTones: Record<NonNullable<IconBadgeProps["tone"]>, string> = {
  success: "bg-success-container text-on-success-container",
  error: "bg-error-container text-on-error-container",
  neutral: "bg-surface-variant text-on-surface-variant",
  primary: "bg-surface-variant text-on-surface-variant badge-3d",
};

/** Round icon chip used at the corner of cards. */
export function IconBadge({ icon, tone = "neutral", className }: IconBadgeProps) {
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full",
        iconTones[tone],
        className,
      )}
    >
      <Icon name={icon} />
    </span>
  );
}
