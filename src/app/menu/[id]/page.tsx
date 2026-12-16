import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight, Crown, MapPin, Store } from "lucide-react";
import { getMenuItemById, getMenuItems } from "@/lib/api/menu";
import { getOrders } from "@/lib/api/orders";
import { getFavoriteIds } from "@/lib/api/favorites";
import { getSession } from "@/lib/core/server";
import type { MenuItem } from "@/lib/types/menu";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { MenuItemCard } from "@/components/home/menu-item-card";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { StarRating } from "@/components/shared/star-rating";
import { cn } from "@/lib/utils";
import { ItemGallery } from "./_components/item-gallery";
import { OrderForm } from "./_components/order-form";
import { ReviewsSection } from "./_components/reviews-section";

async function ItemDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Item details are private: logged-out visitors go to sign-in first,
  // then come back to this item after logging in.
  const session = await getSession();
  if (!session) {
    redirect(`/sign-in?redirectTo=${encodeURIComponent(`/menu/${id}`)}`);
  }
  if (session.user?.isBlocked) {
    redirect("/unauthorized");
  }

  let item: MenuItem | null = null;
  let loadError = "";

  try {
    const result = await getMenuItemById(id);
    if (result && typeof result === "object" && "itemName" in result) {
      item = result;
    } else {
      loadError =
        (result as { message?: string })?.message ||
        "This item is not available.";
    }
  } catch (error) {
    const digest = (error as { digest?: string })?.digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
    loadError = "Could not load this item. Please try again.";
  }

  if (!item) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6">
        <Card className="text-center">
          <CardHeader>
            <CardTitle className="font-heading text-2xl">
              Item not available
            </CardTitle>
            <CardDescription>{loadError}</CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/browse-menu"
              className={cn(buttonVariants(), "rounded-xl px-6")}
            >
              Browse Menu
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const current = item;
  const role = session.user?.role as string | undefined;
  const userId = session.user?.id;
  const isOwnItem = current.vendorId === userId;
  const canOrder = role === "customer" && !isOwnItem;
  const vendorName =
    current.vendor?.businessName ||
    current.vendor?.name ||
    "Local kitchen";

  // The badge stays only while the vendor's paid period is running.
  const vendorExpiresAt = current.vendor?.subscriptionExpiresAt
    ? new Date(current.vendor.subscriptionExpiresAt)
    : null;
  const isPremium =
    current.vendor?.subscriptionPlan === "premium" &&
    vendorExpiresAt !== null &&
    vendorExpiresAt > new Date();

  const ratingAvg = current.ratingAvg ?? 0;
  const ratingCount = current.ratingCount ?? 0;
  const reviews = current.reviews ?? [];

  // A customer can review the item once their order for it is accepted.
  let canReview = false;
  if (role === "customer" && !isOwnItem) {
    try {
      const result = await getOrders("status=accepted");
      if (Array.isArray(result)) {
        canReview = result.some((order) => order.itemId === current._id);
      }
    } catch (error) {
      const digest = (error as { digest?: string })?.digest ?? "";
      if (digest.startsWith("NEXT_REDIRECT")) throw error;
    }
  }

  // Only other approved items from the same vendor are suggested.
  let relatedItems: MenuItem[] = [];
  try {
    const result = await getMenuItems(
      `vendorId=${encodeURIComponent(current.vendorId)}`
    );
    if (Array.isArray(result)) {
      relatedItems = result
        .filter((entry) => entry._id !== current._id)
        .slice(0, 3);
    }
  } catch {
    relatedItems = [];
  }

  let favoriteIds: string[] = [];
  if (role === "customer") {
    try {
      favoriteIds = await getFavoriteIds();
    } catch (error) {
      const digest = (error as { digest?: string })?.digest ?? "";
      if (digest.startsWith("NEXT_REDIRECT")) throw error;
      favoriteIds = [];
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
      >
        <Link href="/" className="transition-colors hover:text-primary">
          Home
        </Link>
        <ChevronRight className="size-4 shrink-0" />
        <Link
          href="/browse-menu"
          className="transition-colors hover:text-primary"
        >
          Browse Menu
        </Link>
        <ChevronRight className="size-4 shrink-0" />
        <Link
          href={`/browse-menu?category=${encodeURIComponent(current.category)}`}
          className="transition-colors hover:text-primary"
        >
          {current.category}
        </Link>
        <ChevronRight className="size-4 shrink-0" />
        <span className="truncate font-medium text-foreground">
          {current.itemName}
        </span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.95fr)] lg:gap-10">
        <div className="min-w-0">
          <ItemGallery
            images={current.images ?? []}
            itemName={current.itemName}
          />

          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="font-heading text-xl">
                About this item
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
                {current.description}
              </p>
            </CardContent>
          </Card>
        </div>

        <aside className="min-w-0">
          <div className="lg:sticky lg:top-24">
            <Card className="border-primary/15 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{current.category}</Badge>
                    {isPremium && (
                      <Badge className="bg-amber-500 text-white hover:bg-amber-500">
                        <Crown className="size-3.5" />
                        Premium Vendor
                      </Badge>
                    )}
                  </div>
                  {role === "customer" && (
                    <FavoriteButton
                      itemId={current._id}
                      itemName={current.itemName}
                      isFavorite={favoriteIds.includes(current._id)}
                      variant="button"
                      className="h-9 shrink-0 rounded-lg px-3 text-xs"
                    />
                  )}
                </div>

                <h1 className="mt-4 font-heading text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                  {current.itemName}
                </h1>

                <Link
                  href="#reviews"
                  className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-lg text-sm transition-opacity hover:opacity-80"
                >
                  <StarRating rating={ratingAvg} size="sm" />
                  {ratingCount > 0 ? (
                    <>
                      <span className="font-semibold text-foreground">
                        {ratingAvg.toFixed(1)}
                      </span>
                      <span className="text-muted-foreground">
                        ({ratingCount} review{ratingCount === 1 ? "" : "s"})
                      </span>
                    </>
                  ) : (
                    <span className="text-muted-foreground">
                      No ratings yet
                    </span>
                  )}
                </Link>

                <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <Store className="size-4 shrink-0 text-primary" />
                    <span className="truncate">{vendorName}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="size-4 shrink-0 text-primary" />
                    <span className="truncate">{current.location}</span>
                  </p>
                </div>

                <div className="mt-5 flex items-baseline justify-between gap-3">
                  <p className="font-heading text-3xl font-bold text-primary">
                    ৳{current.price}
                  </p>
                  <span className="text-xs text-muted-foreground">
                    per item
                  </span>
                </div>

                <Separator className="my-5" />

                {canOrder ? (
                  <div>
                    <h2 className="font-heading text-lg font-semibold">
                      Order this item
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      The vendor will confirm or reject your order.
                    </p>
                    <div className="mt-4">
                      <OrderForm
                        itemId={current._id}
                        itemName={current.itemName}
                        price={current.price}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border bg-secondary/40 p-4 text-sm leading-relaxed text-muted-foreground">
                    {isOwnItem
                      ? "This is your item. Customers can order it from the browse page — you can pause or edit it from My Menu Items."
                      : role === "admin"
                        ? "Admins can't place customer orders. Customers order from the browse page."
                        : "Only customers can place orders. Sign in with a customer account to order this item."}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </aside>
      </div>

      <div className="mt-12">
        <ReviewsSection
          itemId={current._id}
          reviews={reviews}
          ratingAvg={ratingAvg}
          ratingCount={ratingCount}
          role={role}
          currentUserId={userId}
          canReview={canReview}
        />
      </div>

      {relatedItems.length > 0 && (
        <section className="mt-14 border-t pt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-primary">
                More to try
              </p>
              <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                More from {vendorName}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Other dishes from the same kitchen.
              </p>
            </div>
            <Link
              href="/browse-menu"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 rounded-xl px-5"
              )}
            >
              Browse Menu
            </Link>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedItems.map((related) => (
              <MenuItemCard
                key={related._id}
                item={related}
                isFavorite={favoriteIds.includes(related._id)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ItemDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading this item…
        </p>
      }
    >
      <ItemDetailsContent params={params} />
    </Suspense>
  );
}
