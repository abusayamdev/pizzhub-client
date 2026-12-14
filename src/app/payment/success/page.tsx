import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/core/server";
import { stripe } from "@/lib/stripe";
import { verifyCheckoutSession } from "@/lib/api/payments";
import { CheckCircle2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

async function PaymentSuccessContent({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;

  const session = await getSession();
  if (!session) {
    redirect("/sign-in");
  }

  // Look the session up on the server just to show receipt details.
  // Activation itself happens in the webhook, never on this page.
  let receipt: {
    amount: string;
    email?: string;
    transactionId: string;
  } | null = null;

  if (sessionId && stripe) {
    try {
      const checkoutSession = await stripe.checkout.sessions.retrieve(
        sessionId,
        { expand: ["payment_intent"] }
      );

      if (checkoutSession.status === "open") {
        redirect("/");
      }

      if (
        checkoutSession.status === "complete" &&
        checkoutSession.payment_status === "paid"
      ) {
        const paymentIntent =
          typeof checkoutSession.payment_intent === "object"
            ? checkoutSession.payment_intent
            : null;
        receipt = {
          amount: new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: checkoutSession.currency || "usd",
          }).format((checkoutSession.amount_total ?? 0) / 100),
          email: checkoutSession.customer_details?.email ?? undefined,
          transactionId: paymentIntent?.id ?? checkoutSession.id,
        };

        // Belt and braces: verify with the server right away in case
        // the webhook is delayed or can't reach this environment.
        await verifyCheckoutSession(checkoutSession.id);
      }
    } catch (error) {
      const digest = (error as { digest?: string })?.digest ?? "";
      if (digest.startsWith("NEXT_REDIRECT")) throw error;
      receipt = null;
    }
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-16 sm:px-6">
      <Card className="text-center">
        <CardHeader>
          <CheckCircle2 className="mx-auto size-14 text-green-600" />
          <CardTitle className="font-heading text-2xl">
            Payment Successful!
          </CardTitle>
          <CardDescription>
            Thanks for upgrading. Your Premium plan is being activated — this
            usually takes only a few seconds.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {receipt ? (
            <div className="space-y-1.5 rounded-xl bg-muted px-4 py-3 text-left text-sm">
              <p className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-semibold">{receipt.amount}</span>
              </p>
              {receipt.email && (
                <p className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Email</span>
                  <span className="truncate">{receipt.email}</span>
                </p>
              )}
              <p className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Transaction</span>
                <span
                  title={receipt.transactionId}
                  className="truncate font-mono text-xs"
                >
                  {receipt.transactionId}
                </span>
              </p>
            </div>
          ) : (
            sessionId && (
              <p className="break-all rounded-lg bg-muted px-3 py-2 text-left font-mono text-xs text-muted-foreground">
                Session: {sessionId}
              </p>
            )
          )}
          <div className="flex flex-col justify-center gap-2 sm:flex-row">
            <Link
              href="/dashboard/vendor"
              className={cn(buttonVariants(), "rounded-xl px-5")}
            >
              Go to Vendor Dashboard
            </Link>
            <Link
              href="/dashboard/vendor/subscription"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "rounded-xl px-5"
              )}
            >
              View Subscription
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Confirming your payment…
        </p>
      }
    >
      <PaymentSuccessContent searchParams={searchParams} />
    </Suspense>
  );
}
