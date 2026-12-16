import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";
import { getMenuItems } from "@/lib/api/menu";
import { getFavoriteIds } from "@/lib/api/favorites";
import type { MenuItem } from "@/lib/types/menu";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MenuItemCard } from "@/components/home/menu-item-card";
import { EmptyState } from "@/components/shared/empty-state";
import { BrowseFilters } from "./_components/browse-filters";

export default async function BrowseMenuPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    category?: string;
    location?: string;
    sort?: string;
  }>;
}) {
  const params = await searchParams;

  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.category) query.set("category", params.category);
  if (params.location) query.set("location", params.location);
  if (params.sort === "price-asc" || params.sort === "price-desc") {
    query.set("sort", params.sort);
  }

  let items: MenuItem[] = [];
  let allItems: MenuItem[] = [];
  let loadError = "";

  try {
    const result = await getMenuItems(query.toString());
    if (Array.isArray(result)) {
      items = result;
    } else {
      loadError = "Could not load the menu. Please try again.";
    }
  } catch {
    loadError = "Could not load the menu. Please try again.";
  }

  try {
    const all = await getMenuItems("");
    if (Array.isArray(all)) allItems = all;
  } catch {
    // Locations just stay empty if this fails; the list above still works.
  }

  // Options come from every approved item, not the filtered list,
  // so the dropdown doesn't shrink while the user is filtering.
  const locations = [...new Set(allItems.map((item) => item.location))].sort(
    (a, b) => a.localeCompare(b)
  );

  let favoriteIds: string[] = [];
  try {
    favoriteIds = await getFavoriteIds();
  } catch {
    favoriteIds = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-sm font-bold uppercase tracking-widest text-primary">
        Browse Menu
      </p>
      <h1 className="mt-2 font-heading text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
        Explore Pizzas Near You
      </h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Search and filter approved items from local pizzerias. Found{" "}
        {items.length} item{items.length === 1 ? "" : "s"}.
      </p>

      <div className="mt-8">
        <BrowseFilters
          locations={locations}
          initialSearch={params.search ?? ""}
          initialCategory={params.category ?? "all"}
          initialLocation={params.location ?? "all"}
          initialSort={params.sort ?? "default"}
        />
      </div>

      {loadError ? (
        <p className="mt-8 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {loadError}
        </p>
      ) : items.length === 0 ? (
        <EmptyState
          Icon={UtensilsCrossed}
          title="No pizzas match your search"
          description="Try a different name, category or location — new items are added by local vendors every day."
          className="mt-10"
        >
          <Link
            href="/browse-menu"
            className={cn(buttonVariants({ variant: "outline" }), "mt-2 rounded-xl")}
          >
            Clear filters
          </Link>
        </EmptyState>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <MenuItemCard
              key={item._id}
              item={item}
              isFavorite={favoriteIds.includes(item._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
