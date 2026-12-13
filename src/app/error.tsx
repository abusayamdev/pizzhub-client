"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Pizza } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

// Shows up if a page crashes while rendering, instead of a raw error screen.
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex w-full max-w-md px-4 py-16 sm:px-6">
      <Card className="w-full text-center">
        <CardHeader>
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <Pizza className="size-7" />
          </div>
          <CardTitle className="font-heading text-2xl">
            Something went wrong
          </CardTitle>
          <CardDescription>
            The page ran into a problem. You can try loading it again — if it
            keeps happening, go back home and come back in a moment.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col justify-center gap-2 sm:flex-row">
          <Button onClick={reset} className="rounded-xl px-5">
            Try Again
          </Button>
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-xl px-5"
            )}
          >
            Go Home
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
