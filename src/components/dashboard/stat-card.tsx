import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type StatCardProps = {
  title: string;
  value: string | number;
  description?: string;
  Icon: LucideIcon;
  iconClassName?: string;
  valueClassName?: string;
};

export function StatCard({
  title,
  value,
  description,
  Icon,
  iconClassName,
  valueClassName,
}: StatCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p
            className={cn(
              "mt-2 truncate font-heading text-3xl font-bold",
              valueClassName
            )}
          >
            {value}
          </p>
          {description && (
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          )}
        </div>
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary",
            iconClassName
          )}
        >
          <Icon className="size-5" strokeWidth={1.75} />
        </span>
      </div>
    </Card>
  );
}
