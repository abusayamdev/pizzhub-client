import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Crown, MapPin, Store } from "lucide-react";
import { getMenuItemById } from "@/lib/api/menu";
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
import { cn } from "@/lib/utils";
import { ItemGallery } from "./_components/item-gallery";
import { OrderForm } from "./_components/order-form";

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

  const role = session.user?.role as string | undefined;
  const userId = session.user?.id;
  const isOwnItem = item.vendorId === userId;
  const canOrder = role === "customer" && !isOwnItem;
  // The badge stays only while the vendor's paid period is running.
  const vendorExpiresAt = item.vendor?.subscriptionExpiresAt
    ? new Date(item.vendor.subscriptionExpiresAt)
    : null;
  const isPremium =
    item.vendor?.subscriptionPlan === "premium" &&
    vendorExpiresAt !== null &&
    vendorExpiresAt > new Date();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-2">
        <ItemGallery images={item.images ?? []} itemName={item.itemName} />

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{item.category}</Badge>
            {isPremium && (
              <Badge className="bg-amber-500 text-white hover:bg-amber-500">
                <Crown className="size-3.5" />
                Premium Vendor
              </Badge>
            )}
          </div>

          <h1 className="mt-4 font-heading text-3xl font-bold leading-tight sm:text-4xl">
            {item.itemName}
          </h1>

          <div className="mt-4 space-y-2 text-sm text-muted-foreground">
            <p className="flex items-center gap-2">
              <Store className="size-4 text-primary" />
              {item.vendor?.businessName || item.vendor?.name || "Local kitchen"}
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="size-4 text-primary" />
              {item.location}
            </p>
          </div>

          <p className="mt-6 text-3xl font-bold text-primary">৳{item.price}</p>

          <p className="mt-5 whitespace-pre-line leading-relaxed text-muted-foreground">
            {item.description}
          </p>

          <div className="mt-8">
            {canOrder ? (
              <Card>
                <CardHeader>
                  <CardTitle className="font-heading">Order this item</CardTitle>
                  <CardDescription>
                    The vendor will confirm or reject your order.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <OrderForm
                    itemId={item._id}
                    itemName={item.itemName}
                    price={item.price}
                  />
                </CardContent>
              </Card>
            ) : (
              <div className="rounded-2xl border bg-secondary/40 p-5 text-sm leading-relaxed text-muted-foreground">
                {isOwnItem
                  ? "This is your item. Customers can order it from the browse page — you can pause or edit it from My Menu Items."
                  : role === "admin"
                    ? "Admins can't place customer orders. Customers order from the browse page."
                    : "Only customers can place orders. Sign in with a customer account to order this item."}
              </div>
            )}
          </div>
        </div>
      </div>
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
