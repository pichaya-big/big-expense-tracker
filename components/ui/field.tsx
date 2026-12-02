import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** Recessed "well" look shared by every text-like control. */
export const fieldClass =
  "tactile-well w-full rounded-base border border-outline-variant/60 bg-surface-low px-gutter-md py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant transition-colors duration-100 focus:border-primary focus:bg-surface-lowest focus:outline-none focus:ring-2 focus:ring-primary/20";

interface FieldProps {
  label: string;
  className?: string;
  children: ReactNode;
}

/** Label + control wrapper. The control inside is implicitly labelled. */
export function Field({ label, className, children }: FieldProps) {
  return (
    <label className={cn("flex flex-col gap-gutter-xs", className)}>
      <span className="font-label text-label-sm text-on-surface-variant">{label}</span>
      {children}
    </label>
  );
}

export function TextInput({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(fieldClass, className)} {...rest} />;
}

/** Number input in the monospace face with tabular figures. */
export function NumberInput({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type="number"
      inputMode="decimal"
      className={cn(fieldClass, "font-mono text-mono-md tabular-nums", className)}
      {...rest}
    />
  );
}

export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(fieldClass, className)} {...rest}>
      {children}
    </select>
  );
}

/** Pill-shaped search box with a leading icon. */
export function SearchInput({
  className,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  return (
    <div className="relative flex items-center">
      <span
        aria-hidden="true"
        className="material-symbols-outlined pointer-events-none absolute left-3.5 text-title-md text-on-surface-variant"
      >
        search
      </span>
      <input
        type="search"
        className={cn(fieldClass, "rounded-full py-2.5 pl-10", className)}
        {...rest}
      />
    </div>
  );
}

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

/** Checkbox styled to match the system (accent colour = primary). */
export function Checkbox({ checked, onChange, label }: ToggleProps) {
  return (
    <input
      type="checkbox"
      checked={checked}
      aria-label={label}
      onChange={(e) => onChange(e.target.checked)}
      className="size-5 cursor-pointer rounded accent-primary"
    />
  );
}
