import type { OrderStatus } from "@/lib/types/order";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-amber-500 text-white hover:bg-amber-500",
  accepted: "bg-green-600 text-white hover:bg-green-600",
  rejected: "bg-destructive text-white hover:bg-destructive",
  cancelled: "bg-stone-500 text-white hover:bg-stone-500",
};

// One badge style shared by the customer and vendor order lists.
export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge className={cn("capitalize", statusStyles[status])}>{status}</Badge>
  );
}
