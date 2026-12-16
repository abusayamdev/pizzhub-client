import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getVendorStats } from "@/lib/api/stats";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MenuItemForm } from "../_components/menu-item-form";

// The stats check loads per request, so it runs inside this
// boundary — the shell can paint instantly instead of waiting.
export default function AddMenuItemPage() {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading your dashboard…
        </p>
      }
    >
      <AddMenuItemContent />
    </Suspense>
  );
}

async function AddMenuItemContent() {
  // Free vendors stop at 3 posts — send them to upgrade first
  // instead of letting them fill in the whole form for nothing.
  try {
    const stats = await getVendorStats();
    const expiresAt = stats?.subscriptionExpiresAt
      ? new Date(stats.subscriptionExpiresAt)
      : null;
    const isPremium =
      stats?.subscriptionPlan === "premium" &&
      expiresAt !== null &&
      expiresAt > new Date();
    if (!isPremium && (stats?.activeMenuItems ?? 0) >= 3) {
      redirect("/dashboard/vendor/subscription");
    }
  } catch (error) {
    const digest = (error as { digest?: string })?.digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
    // Stats failed to load — the form can still try, and the server
    // enforces the same limit again when the item is saved.
  }
  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="font-heading text-2xl font-bold sm:text-3xl">
        Add Menu Item
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        New items stay pending until an admin approves them.
      </p>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="font-heading">Item details</CardTitle>
          <CardDescription>
            Add a clear name, price and at least one photo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* The key forces a fresh form when arriving from edit */}
          <MenuItemForm key="create" mode="create" />
        </CardContent>
      </Card>
    </div>
  );
}
