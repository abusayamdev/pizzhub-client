import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/core/server";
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
          {sessionId && (
            <p className="break-all rounded-lg bg-muted px-3 py-2 text-left font-mono text-xs text-muted-foreground">
              Session: {sessionId}
            </p>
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
