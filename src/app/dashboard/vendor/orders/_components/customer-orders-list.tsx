"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Check,
  Loader2,
  MapPin,
  Quote,
  ShoppingBag,
  X,
} from "lucide-react";
import { setOrderStatus } from "@/lib/api/orders";
import { formatDate } from "@/lib/formatters";
import type { Order, OrderStatus } from "@/lib/types/order";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { OrderStatusBadge } from "@/components/shared/order-status-badge";

function getInitials(name?: string) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function CustomerOrdersList({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered =
    statusFilter === "all"
      ? orders
      : orders.filter((order) => order.status === statusFilter);

  async function handleStatus(order: Order, status: OrderStatus) {
    setBusyId(order._id);
    try {
      const result = await setOrderStatus(order._id, status);
      if (result?.acknowledged) {
        toast.success(
          status === "accepted"
            ? `Order accepted. Time to fire up the oven!`
            : `Order rejected.`
        );
        router.refresh();
      } else {
        toast.error(result?.message || "Could not update this order.");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed py-16 text-center">
        <ShoppingBag className="size-10 text-muted-foreground" />
        <p className="font-heading text-lg font-semibold">No orders yet</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          Customer orders for your items will show up here.
        </p>
      </div>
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
        filtered.map((order) => (
          <article
            key={order._id}
            className="rounded-2xl border bg-card p-5 shadow-sm"
          >
            <div className="flex flex-col gap-4 lg:flex-row">
              <div className="flex min-w-0 flex-1 items-start gap-4">
                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl">
                  {order.item?.images?.[0] ? (
                    <Image
                      src={order.item.images[0]}
                      alt={order.item.itemName ?? "Ordered item"}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-muted text-xs text-muted-foreground">
                      No photo
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-heading font-semibold">
                      {order.item?.itemName || "Ordered item"}
                      {order.item?.price && (
                        <span className="ml-2 font-bold text-primary">
                          ৳{order.item.price}
                        </span>
                      )}
                    </h3>
                    <OrderStatusBadge status={order.status} />
                  </div>

                  <div className="mt-2 flex items-center gap-2.5">
                    <Avatar className="size-8">
                      {order.customer?.image && (
                        <AvatarImage
                          src={order.customer.image}
                          alt={order.customer.name ?? ""}
                        />
                      )}
                      <AvatarFallback className="text-xs font-semibold">
                        {getInitials(order.customer?.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {order.customer?.name || "Customer"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {order.customer?.email}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="size-3.5 shrink-0 text-primary" />
                    <span className="truncate">{order.deliveryAddress}</span>
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Delivery:{" "}
                    <span className="font-medium text-foreground">
                      {formatDate(order.deliveryDate)}
                    </span>
                    {" · "}Ordered {formatDate(order.createdAt)}
                  </p>

                  {order.message && (
                    <p className="mt-3 flex gap-2 rounded-xl bg-muted/60 p-3 text-sm text-muted-foreground">
                      <Quote className="mt-0.5 size-4 shrink-0 text-primary" />
                      {order.message}
                    </p>
                  )}
                </div>
              </div>

              {order.status === "pending" && (
                <div className="flex shrink-0 gap-2 lg:flex-col">
                  <Button
                    type="button"
                    size="sm"
                    disabled={busyId === order._id}
                    onClick={() => handleStatus(order, "accepted")}
                    className="h-9 flex-1 rounded-lg bg-green-600 text-white hover:bg-green-600/90 lg:flex-none"
                  >
                    {busyId === order._id ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Check className="size-3.5" />
                    )}
                    Accept
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={busyId === order._id}
                    onClick={() => handleStatus(order, "rejected")}
                    className="h-9 flex-1 rounded-lg text-destructive hover:text-destructive lg:flex-none"
                  >
                    <X className="size-3.5" />
                    Reject
                  </Button>
                </div>
              )}
            </div>
          </article>
        ))
      )}
    </div>
  );
}
