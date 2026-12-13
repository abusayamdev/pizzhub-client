import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { XCircle } from "lucide-react";
import { getSession } from "@/lib/core/server";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

async function PaymentCancelContent() {
  const session = await getSession();
  if (!session) {
    redirect("/sign-in");
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-16 sm:px-6">
      <Card className="text-center">
        <CardHeader>
          <XCircle className="mx-auto size-14 text-destructive" />
          <CardTitle className="font-heading text-2xl">
            Payment Cancelled
          </CardTitle>
          <CardDescription>
            No charge was made and your plan hasn&apos;t changed. You can try
            again whenever you&apos;re ready.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col justify-center gap-2 sm:flex-row">
          <Link
            href="/dashboard/vendor/subscription"
            className={cn(buttonVariants(), "rounded-xl px-5")}
          >
            Try Again
          </Link>
          <Link
            href="/browse-menu"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-xl px-5"
            )}
          >
            Browse Menu
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading…
        </p>
      }
    >
      <PaymentCancelContent />
    </Suspense>
  );
}
