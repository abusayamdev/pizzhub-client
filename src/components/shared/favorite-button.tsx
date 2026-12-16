"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Heart, Loader2 } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { toggleFavorite } from "@/lib/api/favorites";
import { cn } from "@/lib/utils";

type FavoriteButtonProps = {
  itemId: string;
  itemName?: string;
  isFavorite?: boolean;
  variant?: "icon" | "button";
  className?: string;
};

// Heart toggle used on menu cards and the item details page. Only
// customers can save favorites; guests are sent to sign in first.
export function FavoriteButton({
  itemId,
  itemName,
  isFavorite = false,
  variant = "icon",
  className,
}: FavoriteButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [favorite, setFavorite] = useState(isFavorite);
  const [busy, setBusy] = useState(false);

  const user = session?.user;
  const role = user?.role as string | undefined;

  // Vendors and admins don't have a wishlist.
  if (user && role !== "customer") return null;

  const label = favorite
    ? `Remove ${itemName ?? "item"} from favorites`
    : `Add ${itemName ?? "item"} to favorites`;

  async function handleClick() {
    if (isPending || busy) return;

    if (!user) {
      toast.info("Sign in as a customer to save favorites.");
      router.push(
        `/sign-in?redirectTo=${encodeURIComponent(pathname || "/")}`
      );
      return;
    }

    setBusy(true);
    try {
      const result = await toggleFavorite(itemId);
      if (typeof result?.isFavorite === "boolean") {
        setFavorite(result.isFavorite);
        toast.success(
          result.isFavorite
            ? `${itemName ?? "Item"} added to favorites.`
            : `${itemName ?? "Item"} removed from favorites.`
        );
        router.refresh();
      } else {
        toast.error(
          result?.message || "Could not update favorites. Please try again."
        );
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={busy || isPending}
        aria-label={label}
        aria-pressed={favorite}
        className={cn(
          "inline-flex h-10 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors disabled:opacity-70",
          favorite
            ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400"
            : "border-input bg-background hover:bg-muted",
          className
        )}
      >
        {busy ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Heart className={cn("size-4", favorite && "fill-current")} />
        )}
        {favorite ? "Saved" : "Save"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy || isPending}
      aria-label={label}
      aria-pressed={favorite}
      className={cn(
        "flex size-9 items-center justify-center rounded-full border border-white/70 bg-white/95 text-stone-700 shadow-sm backdrop-blur transition hover:scale-105 hover:bg-white disabled:opacity-70",
        favorite && "text-red-600",
        className
      )}
    >
      {busy ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Heart className={cn("size-4.5", favorite && "fill-current")} />
      )}
    </button>
  );
}
