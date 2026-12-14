import { Suspense } from "react";
import {
  Clock,
  CreditCard,
  Crown,
  Store,
  User,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { getAdminStats } from "@/lib/api/stats";
import { chartColors, type AdminStats } from "@/lib/types/stats";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import {
  StatusBarChart,
  StatusPieChart,
} from "@/components/dashboard/status-charts";

// The session/stats load per request, so they run inside this
// boundary — the shell can paint instantly instead of waiting.
export default function AdminOverviewPage() {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading your dashboard…
        </p>
      }
    >
      <AdminOverviewContent />
    </Suspense>
  );
}

async function AdminOverviewContent() {
  let stats: AdminStats | null = null;
  let loadError = "";

  try {
    stats = await getAdminStats();
  } catch (error) {
    const digest = (error as { digest?: string })?.digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
    loadError = "Could not load the overview. Please try again.";
  }

  // An error-shaped response must never reach the charts below.
  if (
    !loadError &&
    (typeof stats?.totalUsers !== "number" || !stats.itemsByStatus)
  ) {
    loadError = "Could not load the overview. Please try again.";
    stats = null;
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold sm:text-3xl">
        Admin Overview
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Platform totals for users, menu items and transactions.
      </p>

      {loadError || !stats ? (
        <p className="mt-6 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {loadError || "Could not load the overview. Please try again."}
        </p>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
            <StatCard title="Total Users" value={stats.totalUsers} Icon={Users} />
            <StatCard
              title="Vendors"
              value={stats.totalVendors}
              Icon={Store}
              iconClassName="bg-amber-100 text-amber-600"
            />
            <StatCard
              title="Customers"
              value={stats.totalCustomers}
              Icon={User}
              iconClassName="bg-red-100 text-red-600"
            />
            <StatCard
              title="Menu Items"
              value={stats.totalMenuItems}
              Icon={UtensilsCrossed}
            />
            <StatCard
              title="Pending Items"
              value={stats.pendingMenuItems}
              description="Waiting for review"
              Icon={Clock}
              iconClassName="bg-amber-100 text-amber-600"
              valueClassName={
                stats.pendingMenuItems > 0 ? "text-amber-600" : undefined
              }
            />
            <StatCard
              title="Premium Subscribers"
              value={stats.premiumSubscribers}
              description="Vendors on an active Premium plan"
              Icon={Crown}
              iconClassName="bg-amber-100 text-amber-600"
            />
            <StatCard
              title="Transactions"
              value={stats.totalTransactions}
              Icon={CreditCard}
              iconClassName="bg-violet-100 text-violet-600"
            />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading">Users by role</CardTitle>
              </CardHeader>
              <CardContent>
                <StatusPieChart
                  data={[
                    {
                      name: "vendors",
                      value: stats.totalVendors,
                      color: chartColors.vendors,
                    },
                    {
                      name: "customers",
                      value: stats.totalCustomers,
                      color: chartColors.customers,
                    },
                    {
                      name: "admins",
                      value: stats.totalAdmins,
                      color: chartColors.admins,
                    },
                  ]}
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
