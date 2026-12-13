import Link from "next/link";
import { Pizza } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex w-full max-w-md px-4 py-16 sm:px-6">
      <Card className="w-full text-center">
        <CardHeader>
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Pizza className="size-7" />
          </div>
          <p className="font-heading text-5xl font-bold text-primary">404</p>
          <CardTitle className="font-heading text-2xl">
            This slice is missing
          </CardTitle>
          <CardDescription>
            The page you&apos;re looking for doesn&apos;t exist or may have
            been moved.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col justify-center gap-2 sm:flex-row">
          <Link href="/" className={cn(buttonVariants(), "rounded-xl px-5")}>
            Go Home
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
