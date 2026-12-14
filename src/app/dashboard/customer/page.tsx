import { Suspense } from "react";
import {
  Ban,
  CheckCircle2,
  Clock,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { getCustomerStats } from "@/lib/api/stats";
import { chartColors, type CustomerStats } from "@/lib/types/stats";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusPieChart } from "@/components/dashboard/status-charts";

// The session/stats load per request, so they run inside this
// boundary — the shell can paint instantly instead of waiting.
export default function CustomerOverviewPage() {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading your dashboard…
        </p>
      }
    >
      <CustomerOverviewContent />
    </Suspense>
  );
}

async function CustomerOverviewContent() {
  let stats: CustomerStats | null = null;
  let loadError = "";

  try {
    stats = await getCustomerStats();
  } catch (error) {
    const digest = (error as { digest?: string })?.digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
    loadError = "Could not load your overview. Please try again.";
  }

  // An error-shaped response must never reach the charts below.
  if (
    !loadError &&
    (typeof stats?.total !== "number" || !stats.ordersByStatus)
  ) {
    loadError = "Could not load your overview. Please try again.";
    stats = null;
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold sm:text-3xl">
        Customer Overview
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        A quick look at all your orders.
      </p>

      {loadError || !stats ? (
        <p className="mt-6 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {loadError || "Could not load your overview. Please try again."}
        </p>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
            <StatCard
              title="Total Orders"
              value={stats.total}
              Icon={ShoppingBag}
            />
            <StatCard
              title="Pending"
              value={stats.pending}
              Icon={Clock}
              iconClassName="bg-amber-100 text-amber-600"
            />
            <StatCard
              title="Accepted"
              value={stats.accepted}
              Icon={CheckCircle2}
              iconClassName="bg-green-100 text-green-600"
            />
            <StatCard
              title="Rejected"
              value={stats.rejected}
              Icon={XCircle}
              iconClassName="bg-red-100 text-red-600"
            />
            <StatCard
              title="Cancelled"
              value={stats.cancelled}
              Icon={Ban}
              iconClassName="bg-stone-200 text-stone-600"
            />
          </div>

          <Card className="mt-6">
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
        </>
      )}
    </div>
  );
}
