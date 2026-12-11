"use client";

import { Icon } from "@/components/ui/icon";
import { toneText } from "@/features/finance/tones";
import type { Tone } from "@/features/finance/types";
import { cn } from "@/lib/cn";

export interface IconOption {
  name: string;
  label: string;
}

interface IconPickerProps {
  label: string;
  options: readonly IconOption[];
  value: string;
  onChange: (name: string) => void;
  /** สีของไอคอนที่เลือก (ใช้สีเดียวกับที่จะแสดงจริง) */
  tone?: Tone;
}

/** ตารางไอคอนให้เลือกแบบ radio: กดได้ทีละอัน มีชื่อกำกับทุกปุ่มสำหรับเครื่องอ่านหน้าจอ */
export function IconPicker({ label, options, value, onChange, tone = "primary" }: Readonly<IconPickerProps>) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-6 gap-gutter-xs sm:grid-cols-8">
      {options.map((option) => {
        const selected = option.name === value;
        return (
          <button
            key={option.name}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={option.label}
            title={option.label}
            onClick={() => onChange(option.name)}
            className={cn(
              "flex aspect-square items-center justify-center rounded-2xl border transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              selected
                ? "border-primary bg-surface-lowest shadow-sm"
                : "border-outline-variant/40 bg-surface-low text-on-surface-variant hover:bg-surface-container",
            )}
          >
            <Icon name={option.name} filled={selected} className={cn(selected && toneText[tone])} />
          </button>
        );
      })}
    </div>
  );
}
