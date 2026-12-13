import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

// Shown whenever a protected route rejects a user (not signed in,
// wrong role, or blocked). Server helpers redirect here.
export default function UnauthorizedPage() {
  return (
    <div className="mx-auto flex w-full max-w-md px-4 py-16 sm:px-6">
      <Card className="w-full text-center">
        <CardHeader>
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <ShieldAlert className="size-7" />
          </div>
          <CardTitle className="font-heading text-2xl">Access denied</CardTitle>
          <CardDescription>
            You don&apos;t have permission to view this page, or your session
            has expired. Please sign in with the right account.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href="/sign-in" className={cn(buttonVariants())}>
            Sign In
          </Link>
          <Link
            href="/"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Go Home
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
