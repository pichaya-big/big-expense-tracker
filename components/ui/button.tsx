import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

type Variant = "primary" | "secondary" | "danger" | "ghost";

interface StyleOptions {
  variant?: Variant;
  fullWidth?: boolean;
  compact?: boolean;
  className?: string;
}

const base =
  "inline-flex items-center justify-center gap-gutter-sm rounded-full font-label text-label-lg transition-[transform,box-shadow,background-color] duration-100 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "btn-3d-primary bg-primary text-on-primary hover:bg-primary-container",
  secondary:
    "btn-3d-secondary border border-outline-variant bg-surface-lowest text-on-surface hover:bg-surface-low",
  danger: "bg-error-container text-on-error-container hover:opacity-90",
  ghost: "text-on-surface-variant hover:bg-surface-container",
};

/** Class string for anything that should look like a button (e.g. <Link>). */
export function buttonStyles({
  variant = "primary",
  fullWidth,
  compact,
  className,
}: StyleOptions = {}) {
  return cn(
    base,
    variants[variant],
    compact ? "px-gutter-md py-2 text-label-sm" : "px-gutter-lg py-3",
    variant === "secondary" && !compact && "py-2.5",
    fullWidth && "w-full",
    className,
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, StyleOptions {
  icon?: string;
  iconPosition?: "start" | "end";
  children: ReactNode;
}

export function Button({
  variant,
  fullWidth,
  compact,
  className,
  icon,
  iconPosition = "start",
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  const iconNode = icon ? <Icon name={icon} /> : null;
  return (
    <button
      type={type}
      className={buttonStyles({ variant, fullWidth, compact, className })}
      {...rest}
    >
      {iconPosition === "start" && iconNode}
      <span>{children}</span>
      {iconPosition === "end" && iconNode}
    </button>
  );
}
