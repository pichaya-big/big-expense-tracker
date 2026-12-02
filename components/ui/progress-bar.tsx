import type { Tone } from "@/features/finance/types";
import { toneBg } from "@/features/finance/tones";
import { cn } from "@/lib/cn";

interface ProgressBarProps {
  /** 0–100 */
  value: number;
  tone?: Tone;
  label: string;
  className?: string;
  thin?: boolean;
}

export function ProgressBar({ value, tone = "success", label, className, thin }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      className={cn(
        "w-full overflow-hidden rounded-full bg-surface-container",
        thin ? "h-2" : "h-2.5",
        className,
      )}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-200 ease-surface-enter", toneBg[tone])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
