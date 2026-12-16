"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Ban,
  Check,
  ChevronDown,
  Clock,
  Loader2,
  MapPin,
  ShoppingBag,
  Star,
  Store,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { setOrderStatus } from "@/lib/api/orders";
import { formatDate } from "@/lib/formatters";
import type { Order } from "@/lib/types/order";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { OrderStatusBadge } from "@/components/shared/order-status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { cn } from "@/lib/utils";

// Second step of the timeline depends on where the order stands now.
const timelineEnd: Record<Order["status"], { label: string; hint: string }> = {
  pending: {
    label: "Waiting for the vendor",
    hint: "The vendor will accept or reject your order soon.",
  },
  accepted: {
    label: "Accepted by the vendor",
    hint: "Your food is being prepared.",
  },
  rejected: {
    label: "Rejected by the vendor",
    hint: "This order was turned down by the restaurant.",
  },
  cancelled: {
    label: "Cancelled",
    hint: "This order was cancelled before it was accepted.",
  },
};

export function MyOrdersList({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);

  const filtered =
    statusFilter === "all"
      ? orders
      : orders.filter((order) => order.status === statusFilter);

  async function handleCancel(order: Order) {
    setBusyId(order._id);
    try {
      const result = await setOrderStatus(order._id, "cancelled");
      if (result?.acknowledged) {
        toast.success("Order cancelled.");
        router.refresh();
      } else {
        toast.error(result?.message || "Could not cancel this order.");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        Icon={ShoppingBag}
        title="No orders yet"
        description="When you order a pizza, it will show up here so you can follow its status."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {filtered.length} order{filtered.length === 1 ? "" : "s"}
        </p>
        <Select
          value={statusFilter}
          onValueChange={(value) => value && setStatusFilter(value)}
        >
          <SelectTrigger className="h-10 w-44 rounded-xl bg-card capitalize">
            <SelectValue>
              {(value) =>
                !value || value === "all" ? "All statuses" : String(value)
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="accepted">Accepted</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed py-12 text-center text-muted-foreground">
          No orders with this status.
        </p>
      ) : (
        filtered.map((order) => {
          const expanded = expandedId === order._id;
          return (
            <article
              key={order._id}
              className="rounded-2xl border bg-card p-5 shadow-sm"
            >
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl sm:w-32">
                  {order.item?.images?.[0] ? (
                    <Image
                      src={order.item.images[0]}
                      alt={order.item.itemName ?? "Ordered item"}
                      fill
                      sizes="128px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-muted">
                      <UtensilsCrossed className="size-6 text-muted-foreground" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-heading text-lg font-semibold">
                      {order.item?.itemName || "Ordered item"}
                    </h3>
                    <OrderStatusBadge status={order.status} />
                  </div>

                  <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Store className="size-3.5 shrink-0 text-primary" />
                    {order.vendor?.businessName ||
                      order.vendor?.name ||
                      "Local kitchen"}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="size-3.5 shrink-0 text-primary" />
                    <span className="truncate">{order.deliveryAddress}</span>
                  </p>

                  <p className="mt-2 text-sm text-muted-foreground">
                    Delivery:{" "}
                    <span className="font-medium text-foreground">
                      {formatDate(order.deliveryDate)}
                    </span>
                    {" · "}Requested {formatDate(order.createdAt)}
                    {order.item?.price && (
                      <>
                        {" · "}
                        <span className="font-semibold text-primary">
                          ৳{order.item.price}
                        </span>
                      </>
                    )}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setExpandedId(expanded ? null : order._id)
                      }
                      className="rounded-lg"
                    >
                      {expanded ? "Hide details" : "View details"}
                      <ChevronDown
                        className={cn(
                          "size-4 transition-transform",
                          expanded && "rotate-180"
                        )}
                      />
                    </Button>

                    {order.status === "pending" && (
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={busyId === order._id}
                        onClick={() => setOrderToCancel(order)}
                        className="rounded-lg"
                      >
                        {busyId === order._id && (
                          <Loader2 className="size-3.5 animate-spin" />
                        )}
                        Cancel Order
                      </Button>
                    )}

                    {order.status === "accepted" && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          router.push(`/menu/${order.itemId}#reviews`)
                        }
                        className="rounded-lg"
                      >
                        <Star className="size-3.5 fill-amber-500 text-amber-500" />
                        Rate item
                      </Button>
                    )}
                  </div>

                  {expanded && (
                    <div className="mt-4 grid gap-3 rounded-xl bg-muted/50 p-4 text-sm sm:grid-cols-2">
                      <div>
                        <p className="font-medium">Delivery address</p>
                        <p className="mt-1 text-muted-foreground">
                          {order.deliveryAddress}
                        </p>
                      </div>
                      <div>
                        <p className="font-medium">Delivery date</p>
                        <p className="mt-1 text-muted-foreground">
                          {formatDate(order.deliveryDate)}
                        </p>
                      </div>
                      <div>
                        <p className="font-medium">Requested on</p>
                        <p className="mt-1 text-muted-foreground">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                      {order.message && (
                        <div>
                          <p className="font-medium">Your message</p>
                          <p className="mt-1 text-muted-foreground">
                            {order.message}
                          </p>
                        </div>
                      )}

                      <div className="sm:col-span-2">
                        <p className="font-medium">Order timeline</p>
                        <ol className="mt-3">
                          <li className="relative flex gap-3 pb-5">
                            <span
                              aria-hidden="true"
                              className="absolute left-[11px] top-6 h-full w-px bg-border"
                            />
                            <span className="z-10 flex size-6 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
                              <Check className="size-3.5" />
                            </span>
                            <span>
                              <span className="block text-sm font-medium">
                                Order placed
                              </span>
                              <span className="block text-xs text-muted-foreground">
                                {formatDate(order.createdAt)}
                              </span>
                            </span>
                          </li>
                          <li className="flex gap-3">
                            <span
                              className={cn(
                                "flex size-6 shrink-0 items-center justify-center rounded-full text-white",
                                order.status === "pending" && "bg-amber-500",
                                order.status === "accepted" && "bg-green-600",
                                order.status === "rejected" && "bg-destructive",
                                order.status === "cancelled" && "bg-stone-500"
                              )}
                            >
                              {order.status === "pending" && (
                                <Clock className="size-3.5" />
                              )}
                              {order.status === "accepted" && (
                                <Check className="size-3.5" />
                              )}
                              {order.status === "rejected" && (
                                <X className="size-3.5" />
                              )}
                              {order.status === "cancelled" && (
                                <Ban className="size-3.5" />
                              )}
                            </span>
                            <span>
                              <span className="block text-sm font-medium">
                                {timelineEnd[order.status].label}
                              </span>
                              <span className="block text-xs text-muted-foreground">
                                {timelineEnd[order.status].hint}
                              </span>
                            </span>
                          </li>
                        </ol>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })
      )}

      <AlertDialog
        open={orderToCancel !== null}
        onOpenChange={(open) => {
          if (!open) setOrderToCancel(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
            <AlertDialogDescription>
              Your order for {orderToCancel?.item?.itemName} will be
              cancelled and the vendor will see it right away.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep order</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (orderToCancel) handleCancel(orderToCancel);
              }}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {orderToCancel && busyId === orderToCancel._id
                ? "Cancelling…"
                : "Yes, cancel it"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
