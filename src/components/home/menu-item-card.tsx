import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, Pizza, Star } from "lucide-react";
import type { MenuItem } from "@/lib/types/menu";
import { Badge } from "@/components/ui/badge";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { UserAvatar } from "@/components/shared/user-avatar";

type MenuItemCardProps = {
  item: MenuItem;
  isFavorite?: boolean;
};

export function MenuItemCard({
  item,
  isFavorite = false,
}: MenuItemCardProps) {
  const vendorName = item.vendor?.businessName || item.vendor?.name;
  const ratingCount = item.ratingCount ?? 0;
  const ratingAvg = item.ratingAvg ?? 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[16/10] shrink-0 overflow-hidden bg-muted">
        {item.images?.[0] ? (
          <Image
            src={item.images[0]}
            alt={item.itemName}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 50vw"
            className="scale-[1.9] object-cover transition-transform duration-300 group-hover:scale-[1.96]"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-muted">
            <Pizza className="size-10 text-muted-foreground" strokeWidth={1.5} />
          </div>
        )}

        <Badge className="absolute bottom-3 left-3 bg-white/95 text-xs font-medium text-stone-800 shadow-sm hover:bg-white/95">
          {item.category}
        </Badge>

        <FavoriteButton
          itemId={item._id}
          itemName={item.itemName}
          isFavorite={isFavorite}
          className="absolute right-3 top-3"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 truncate font-heading text-xl font-semibold">
            {item.itemName}
          </h3>
          <span className="shrink-0 font-heading text-lg font-bold text-primary">
            ৳{item.price}
          </span>
        </div>

        <div className="mt-3 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5">
            <UserAvatar
              image={item.vendor?.image}
              name={vendorName || "Local kitchen"}
              className="size-9 shrink-0"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {vendorName || "Local kitchen"}
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="size-3.5 shrink-0 text-primary" />
                <span className="truncate">{item.location}</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 pt-0.5 text-sm">
            {ratingCount > 0 ? (
              <>
                <Star className="size-3.5 fill-amber-500 text-amber-500" />
                <span className="font-semibold">{ratingAvg.toFixed(1)}</span>
                <span className="text-xs text-muted-foreground">
                  ({ratingCount})
                </span>
              </>
            ) : (
              <span className="text-xs font-medium text-muted-foreground">
                New
              </span>
            )}
          </div>
        </div>

        <div className="mt-auto pt-4">
          <div className="border-t pt-4">
            <Link
              href={`/menu/${item._id}`}
              className="group/link flex items-center justify-between text-sm font-semibold text-primary transition-colors hover:text-primary/80"
            >
              View details
              <ArrowRight className="size-4 transition-transform group-hover/link:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
