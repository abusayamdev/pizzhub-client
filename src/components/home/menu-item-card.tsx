import Image from "next/image";
import Link from "next/link";
import { MapPin, Store } from "lucide-react";
import type { MenuItem } from "@/lib/types/menu";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function MenuItemCard({ item }: { item: MenuItem }) {
  // A premium badge only shows while the paid period is still running.
  const expiresAt = item.vendor?.subscriptionExpiresAt
    ? new Date(item.vendor.subscriptionExpiresAt)
    : null;
  const isPremium =
    item.vendor?.subscriptionPlan === "premium" &&
    expiresAt !== null &&
    expiresAt > new Date();
  const vendorName = item.vendor?.businessName || item.vendor?.name;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md">
      <div className="relative h-52 shrink-0">
        {item.images?.[0] ? (
          <Image
            src={item.images[0]}
            alt={item.itemName}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="h-full bg-muted" />
        )}
        <Badge className="absolute left-3 top-3 bg-white/95 text-stone-800 hover:bg-white/95">
          {item.category}
        </Badge>
        {isPremium && (
          <Badge className="absolute right-3 top-3 bg-amber-500 text-white hover:bg-amber-500">
            Premium
          </Badge>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="truncate font-heading text-lg font-semibold">
          {item.itemName}
        </h3>

        <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-3.5 shrink-0 text-primary" />
          <span className="truncate">{item.location}</span>
        </p>

        {vendorName && (
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Store className="size-3.5 shrink-0 text-primary" />
            <span className="truncate">{vendorName}</span>
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="text-xl font-bold text-primary">৳{item.price}</span>
          <Link
            href={`/menu/${item._id}`}
            className={cn(buttonVariants({ size: "sm" }), "rounded-lg px-4")}
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
