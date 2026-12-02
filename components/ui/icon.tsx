import { cn } from "@/lib/cn";

interface IconProps {
  /** Material Symbols ligature name, e.g. "receipt_long". */
  name: string;
  filled?: boolean;
  className?: string;
}

export function Icon({ name, filled = false, className }: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("material-symbols-outlined text-title-md", filled && "is-filled", className)}
    >
      {name}
    </span>
  );
}
