import { Suspense } from "react";
import { Check, CreditCard, Crown, ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/core/server";
import { getVendorStats } from "@/lib/api/stats";
import { getMyTransactions } from "@/lib/api/payments";
import type { Transaction } from "@/lib/types/payment";
import { formatDate } from "@/lib/formatters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UpgradeButton } from "./_components/upgrade-button";

const freeFeatures = [
  "Up to 3 menu item posts",
  "Basic vendor dashboard",
  "Order management",
];

const premiumFeatures = [
  "Unlimited published menu items",
  "Premium vendor badge",
  "Featured placement on the homepage",
  "Everything in the Free plan",
];

// searchParams and the session load per request, so they run
// inside this boundary — the shell can paint instantly instead.
export default function VendorSubscriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading your dashboard…
        </p>
      }
    >
      <VendorSubscriptionContent searchParams={searchParams} />
    </Suspense>
  );
}

async function VendorSubscriptionContent({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const { checkout } = await searchParams;
  const session = await getSession();
  const user = session?.user;

  const expiresAt = user?.subscriptionExpiresAt
    ? new Date(user.subscriptionExpiresAt)
    : null;
  const now = new Date();
  const isPremium =
    user?.subscriptionPlan === "premium" &&
    expiresAt !== null &&
    expiresAt > now;
  const daysLeft = expiresAt
    ? Math.max(0, Math.ceil((expiresAt.getTime() - now.getTime()) / 86400000))
    : 0;

  let activeItems: number | null = null;
  try {
    const stats = await getVendorStats();
    activeItems = stats?.activeMenuItems ?? null;
  } catch (error) {
    const digest = (error as { digest?: string })?.digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
  }

  let myTransactions: Transaction[] = [];
  let historyError = "";
  try {
    const result = await getMyTransactions();
    if (Array.isArray(result)) {
      myTransactions = result;
    } else {
      historyError = "Could not load your payment history.";
    }
  } catch (error) {
    const digest = (error as { digest?: string })?.digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
    // The plan cards above still work without the history list.
    historyError = "Could not load your payment history.";
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <h1 className="font-heading text-2xl font-bold sm:text-3xl">
        Subscription
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {isPremium
          ? `Premium is active until ${formatDate(expiresAt?.toISOString())}.`
          : "Upgrade to publish unlimited items and get featured on the homepage."}
      </p>

      {checkout === "error" && (
        <p className="mt-5 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Premium checkout is not configured on the server yet. Please try
          again later.
        </p>
      )}

      {checkout === "already-premium" && (
        <p className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm">
          You already have an active Premium subscription — no payment is
          needed right now.
        </p>
      )}

      {isPremium && (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white">
            <Crown className="size-5" />
          </span>
          <div>
            <p className="font-heading font-bold">
              You are a Premium subscriber
            </p>
            <p className="text-sm text-muted-foreground">
              Active until {formatDate(expiresAt?.toISOString())} ·{" "}
              {daysLeft} day{daysLeft === 1 ? "" : "s"} left. No payment is
              needed until it expires.
            </p>
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Card className={!isPremium ? "border-primary/40" : undefined}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="font-heading text-xl">Free</CardTitle>
              {!isPremium && <Badge variant="secondary">Current plan</Badge>}
            </div>
            <p className="text-sm text-muted-foreground">
              {activeItems !== null
                ? `${activeItems} of 3 published items used`
                : "For vendors getting started"}
            </p>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {freeFeatures.map((feature) => (
                <li key={feature} className="flex items-center gap-2.5 text-sm">
                  <Check className="size-4 shrink-0 text-muted-foreground" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button
              type="button"
              variant="outline"
              disabled={!isPremium}
              className="mt-7 h-11 w-full rounded-xl"
            >
              {!isPremium ? "Current Plan" : "Free Plan"}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-primary/50 bg-primary/5">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CardTitle className="font-heading text-xl">Premium</CardTitle>
                <Badge className="bg-amber-500 text-white hover:bg-amber-500">
                  <Crown className="size-3.5" />
                  Recommended
                </Badge>
              </div>
              {isPremium && <Badge>Current plan</Badge>}
            </div>
            <p className="mt-1 font-heading text-3xl font-bold">
              $9.99{" "}
              <span className="text-sm font-normal text-muted-foreground">
                one-time payment
              </span>
            </p>
            <p className="text-sm text-muted-foreground">
              30 days of Premium, no recurring charge
            </p>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {premiumFeatures.map((feature) => (
                <li key={feature} className="flex items-center gap-2.5 text-sm">
                  <Check className="size-4 shrink-0 text-primary" />
                  {feature}
                </li>
              ))}
            </ul>
            <div className="mt-7">
              {isPremium ? (
                <Button
                  type="button"
                  variant="outline"
                  disabled
                  className="h-11 w-full rounded-xl"
                >
                  Current Plan
                </Button>
              ) : (
                <UpgradeButton />
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <p className="mt-6 flex items-center justify-center gap-2 text-center text-sm text-muted-foreground">
        <ShieldCheck className="size-4 shrink-0 text-primary" />
        Payment is handled securely by Stripe. Premium activates automatically
        once payment is confirmed.
      </p>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-heading">
            <CreditCard className="size-5 text-primary" />
            Payment history
          </CardTitle>
        </CardHeader>
        <CardContent>
          {historyError ? (
            <p className="py-4 text-sm text-destructive">{historyError}</p>
          ) : myTransactions.length === 0 ? (
            <p className="py-4 text-sm text-muted-foreground">
              No payments yet. Once a payment is verified, it will be listed
              here.
            </p>
          ) : (
            <ul className="divide-y">
              {myTransactions.map((txn) => (
                <li
                  key={txn._id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      {formatDate(txn.createdAt)} ·{" "}
                      <span className="capitalize">{txn.plan}</span>
                    </p>
                    <p
                      title={txn.stripeSessionId}
                      className="mt-0.5 max-w-[260px] truncate font-mono text-xs text-muted-foreground"
                    >
                      {txn.stripeSessionId}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">
                      {(txn.currency || "usd").toUpperCase()}{" "}
                      {Number(txn.amount || 0).toFixed(2)}
                    </span>
                    <Badge
                      variant={
                        txn.status === "paid" ? "default" : "secondary"
                      }
                      className={
                        txn.status === "paid"
                          ? "bg-green-600 text-white hover:bg-green-600"
                          : "capitalize"
                      }
                    >
                      {txn.status}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
