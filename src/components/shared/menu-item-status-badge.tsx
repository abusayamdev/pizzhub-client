import type { MenuItemStatus } from "@/lib/types/menu";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusStyles: Record<MenuItemStatus, string> = {
  approved: "bg-green-600 text-white hover:bg-green-600",
  pending: "bg-amber-500 text-white hover:bg-amber-500",
  rejected: "bg-destructive text-white hover:bg-destructive",
  inactive: "bg-stone-500 text-white hover:bg-stone-500",
};

// One badge style for menu-item status, mirroring OrderStatusBadge.
// Pass className when the badge needs positioning (e.g. over a photo).
export function MenuItemStatusBadge({
  status,
  className,
}: {
  status: MenuItemStatus;
  className?: string;
}) {
  return (
    <Badge className={cn("capitalize", className, statusStyles[status])}>
      {status}
    </Badge>
  );
}
