import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface CardProps {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  id?: string;
  "aria-label"?: string;
}

/** Raised 3D card: white clay surface, specular top edge, warm ambient shadow. */
export function Card({ as: Tag = "section", className, children, ...rest }: CardProps) {
  return (
    <Tag
      className={cn(
        "tactile-card flex flex-col gap-gutter-md rounded-3xl border border-outline-variant/30 bg-surface-lowest p-gutter-lg",
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

interface CardHeaderProps {
  title: string;
  description?: string;
  /** Right-aligned slot: badge, icon badge, tabs… */
  action?: ReactNode;
  as?: "h1" | "h2" | "h3";
}

export function CardHeader({ title, description, action, as: Heading = "h2" }: CardHeaderProps) {
  return (
    <header className="flex flex-col justify-between gap-gutter-sm sm:flex-row sm:items-center">
      <div className="min-w-0">
        <Heading className="font-headline text-headline-md text-on-surface">{title}</Heading>
        {description && (
          <p className="font-body text-body-sm text-on-surface-variant">{description}</p>
        )}
      </div>
      {action}
    </header>
  );
}
