import { Suspense } from "react";
import Link from "next/link";
import { Crown, Plus } from "lucide-react";
import { getMyMenuItems } from "@/lib/api/menu";
import { getSession } from "@/lib/core/server";
import type { MenuItem } from "@/lib/types/menu";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MyItemsList } from "./_components/my-items-list";

async function MyMenuItemsContent() {
  let items: MenuItem[] = [];
  let loadError = "";

  try {
    items = await getMyMenuItems();
  } catch (error) {
    const digest = (error as { digest?: string })?.digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
    loadError = "Could not load your menu items. Please try again.";
  }

  // At the free limit the header button points to upgrade instead
  // of the add form (the form page itself redirects there too).
  let isPremium = false;
  try {
    const session = await getSession();
    const expiresAt = session?.user?.subscriptionExpiresAt
      ? new Date(session.user.subscriptionExpiresAt)
      : null;
    isPremium =
      session?.user?.subscriptionPlan === "premium" &&
      expiresAt !== null &&
      expiresAt > new Date();
  } catch (error) {
    const digest = (error as { digest?: string })?.digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
  }
  const activeCount = items.filter((item) => item.status === "approved").length;
  const canAdd = isPremium || activeCount < 3;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold sm:text-3xl">
            My Menu Items
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {items.length} item{items.length === 1 ? "" : "s"} ·{" "}
            {loadError ? "refresh to try again" : "approval status on each card"}
          </p>
        </div>
        {canAdd ? (
          <Link
            href="/dashboard/vendor/add-menu-item"
            className={cn(buttonVariants(), "h-10 rounded-xl px-4")}
          >
            <Plus className="size-4" />
            Add Item
          </Link>
        ) : (
          <Link
            href="/dashboard/vendor/subscription"
            className={cn(buttonVariants(), "h-10 rounded-xl px-4")}
          >
            <Crown className="size-4" />
            Upgrade to Premium
          </Link>
        )}
      </div>

      {loadError ? (
        <p className="mt-6 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {loadError}
        </p>
      ) : (
        <div className="mt-6">
          <MyItemsList items={items} />
        </div>
      )}
    </div>
  );
}

export default function MyMenuItemsPage() {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading your menu items…
        </p>
      }
    >
      <MyMenuItemsContent />
    </Suspense>
  );
}
