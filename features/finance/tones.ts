import type { Tone } from "./types";

/** Full class strings so Tailwind can see them at build time. */
export const toneText: Record<Tone, string> = {
  primary: "text-primary-container",
  success: "text-success",
  tertiary: "text-tertiary",
  warning: "text-warning",
};

export const toneBg: Record<Tone, string> = {
  primary: "bg-primary-container",
  success: "bg-success",
  tertiary: "bg-tertiary",
  warning: "bg-warning",
};

/** Raw colour (CSS var) for SVG strokes and fills. */
export const toneVar: Record<Tone, string> = {
  primary: "var(--c-primary-container)",
  success: "var(--c-success)",
  tertiary: "var(--c-tertiary)",
  warning: "var(--c-warning)",
};
