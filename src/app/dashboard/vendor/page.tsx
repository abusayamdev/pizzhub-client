import { Suspense } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Crown,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import { getVendorStats } from "@/lib/api/stats";
import { formatDate } from "@/lib/formatters";
import { chartColors, type VendorStats } from "@/lib/types/stats";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import {
  StatusBarChart,
  StatusPieChart,
} from "@/components/dashboard/status-charts";
import { cn } from "@/lib/utils";
import { UpgradeButton } from "@/app/dashboard/vendor/subscription/_components/upgrade-button";

// The session/stats load per request, so they run inside this
// boundary — the shell can paint instantly instead of waiting.
export default function VendorOverviewPage() {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading your dashboard…
        </p>
      }
    >
      <VendorOverviewContent />
    </Suspense>
  );
}

async function VendorOverviewContent() {
  let stats: VendorStats | null = null;
  let loadError = "";

  try {
    stats = await getVendorStats();
  } catch (error) {
    const digest = (error as { digest?: string })?.digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
    loadError = "Could not load your overview. Please try again.";
  }

  // An error-shaped response must never reach the charts below.
  if (
    !loadError &&
    (typeof stats?.totalMenuItems !== "number" ||
      !stats.ordersByStatus ||
      !stats.itemsByStatus)
  ) {
    loadError = "Could not load your overview. Please try again.";
    stats = null;
  }

  // Premium only counts while its paid period is still running.
  const isPremium =
    stats?.subscriptionPlan === "premium" &&
    !!stats.subscriptionExpiresAt &&
    new Date(stats.subscriptionExpiresAt) > new Date();

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold sm:text-3xl">
        Vendor Overview
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Your menu items, orders and subscription at a glance.
      </p>

      {loadError || !stats ? (
        <p className="mt-6 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {loadError || "Could not load your overview. Please try again."}
        </p>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              title="Total Menu Items"
              value={stats.totalMenuItems}
              Icon={UtensilsCrossed}
            />
            <StatCard
              title="Active Items"
              value={stats.activeMenuItems}
              description="Approved and visible to customers"
              Icon={CheckCircle2}
              iconClassName="bg-green-100 text-green-600"
            />
            <StatCard
              title="Pending Orders"
              value={stats.pendingOrders}
              Icon={Clock}
              iconClassName="bg-amber-100 text-amber-600"
            />
            <StatCard
              title="Accepted Orders"
              value={stats.acceptedOrders}
              Icon={ShoppingBag}
              iconClassName="bg-green-100 text-green-600"
            />
          </div>

          <Card className="mt-6">
            <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
              <div className="flex items-center gap-4">
                <span className="flex size-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                  <Crown className="size-6" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="font-heading text-lg font-bold capitalize">
                    {isPremium ? "Premium plan" : "Free plan"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {isPremium
                      ? `Active until ${formatDate(stats.subscriptionExpiresAt)} · unlimited published items`
                      : "Free plan — up to 3 menu item posts"}
                  </p>
                </div>
              </div>
              {isPremium ? (
                <Link
                  href="/dashboard/vendor/subscription"
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-10 rounded-xl px-5"
                  )}
                >
                  Manage Subscription
                </Link>
              ) : (
                <div className="w-full shrink-0 sm:w-56">
                  <UpgradeButton />
                </div>
              )}
            </CardContent>
          </Card>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading">Orders by status</CardTitle>
              </CardHeader>
              <CardContent>
                <StatusPieChart
                  data={Object.entries(stats.ordersByStatus ?? {}).map(
                    ([name, value]) => ({
                      name,
                      value,
                      color: chartColors[name] ?? "#78716c",
                    })
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-heading">
                  Menu items by status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <StatusBarChart
                  data={Object.entries(stats.itemsByStatus ?? {}).map(
                    ([name, value]) => ({
                      name,
                      value,
                      color: chartColors[name] ?? "#78716c",
                    })
                  )}
                />
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
