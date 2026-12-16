import { Suspense } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { getFavoriteItems } from "@/lib/api/favorites";
import type { MenuItem } from "@/lib/types/menu";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MenuItemCard } from "@/components/home/menu-item-card";
import { EmptyState } from "@/components/shared/empty-state";

export default function CustomerFavoritesPage() {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading your favorites.
        </p>
      }
    >
      <FavoritesContent />
    </Suspense>
  );
}

async function FavoritesContent() {
  let items: MenuItem[] = [];
  let loadError = "";

  try {
    const result = await getFavoriteItems();
    if (Array.isArray(result)) {
      items = result;
    } else {
      loadError = "Could not load your favorites. Please try again.";
    }
  } catch (error) {
    const digest = (error as { digest?: string })?.digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
    loadError = "Could not load your favorites. Please try again.";
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold sm:text-3xl">
        My Favorites
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Items you saved to order again later.
      </p>

      {loadError ? (
        <p className="mt-6 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {loadError}
        </p>
      ) : items.length === 0 ? (
        <EmptyState
          Icon={Heart}
          title="No favorites yet"
          description="Tap the heart on any pizza or menu item to save it here for later."
          className="mt-8"
        >
          <Link
            href="/browse-menu"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "mt-2 rounded-xl"
            )}
          >
            Browse Menu
          </Link>
        </EmptyState>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <MenuItemCard key={item._id} item={item} isFavorite />
          ))}
        </div>
      )}
    </div>
  );
}
