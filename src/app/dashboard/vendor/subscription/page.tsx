import { Check, Crown, ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/core/server";
import { getVendorStats } from "@/lib/api/stats";
import { formatDate } from "@/lib/formatters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UpgradeButton } from "./_components/upgrade-button";

const freeFeatures = [
  "Up to 3 published menu items",
  "Basic vendor dashboard",
  "Order management",
];

const premiumFeatures = [
  "Unlimited published menu items",
  "Premium vendor badge",
  "Featured placement on the homepage",
  "Everything in the Free plan",
];

export default async function VendorSubscriptionPage() {
  const session = await getSession();
  const user = session?.user;

  const expiresAt = user?.subscriptionExpiresAt
    ? new Date(user.subscriptionExpiresAt)
    : null;
  const isPremium =
    user?.subscriptionPlan === "premium" &&
    expiresAt !== null &&
    expiresAt > new Date();

  let activeItems: number | null = null;
  try {
    const stats = await getVendorStats();
    activeItems = stats?.activeMenuItems ?? null;
  } catch (error) {
    const digest = (error as { digest?: string })?.digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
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

        <Card className="relative border-primary/50 bg-primary/5">
          <Badge className="absolute -top-3 left-6 bg-amber-500 text-white hover:bg-amber-500">
            <Crown className="size-3.5" />
            Recommended
          </Badge>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="font-heading text-xl">Premium</CardTitle>
              {isPremium && <Badge>Current plan</Badge>}
            </div>
            <p className="text-sm text-muted-foreground">
              One-time payment · 30 days of Premium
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
    </div>
  );
}
