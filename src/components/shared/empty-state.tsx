import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type EmptyStateProps = {
  Icon?: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  // Extra classes for the outer box (e.g. "mt-10" or "rounded-xl").
  className?: string;
  // Replace the default title/description styles when a page differs.
  titleClassName?: string;
  descriptionClassName?: string;
  // Optional action under the text, e.g. a "Clear filters" button.
  children?: ReactNode;
};

// Dashed placeholder box shown when a list has nothing in it yet.
// The defaults match the boxes used across the dashboard and browse page.
export function EmptyState({
  Icon,
  title,
  description,
  className,
  titleClassName = "font-heading text-lg font-semibold",
  descriptionClassName = "max-w-sm text-sm text-muted-foreground",
  children,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-2xl border border-dashed py-16 text-center",
        className
      )}
    >
      {Icon && <Icon className="size-10 text-muted-foreground" />}
      <p className={titleClassName}>{title}</p>
      {description && <p className={descriptionClassName}>{description}</p>}
      {children}
    </div>
  );
}
