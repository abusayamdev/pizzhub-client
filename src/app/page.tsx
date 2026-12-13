import Link from "next/link";
import { ArrowRight, Bike, Pizza } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Step 1 banner only — featured/categories/extra sections arrive in Step 6.
export default function HomePage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <Badge variant="secondary">Hot &amp; Fresh, Every Time</Badge>
          <h1 className="mt-5 font-heading text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Hot &amp; Fresh <span className="text-primary">Pizza</span>{" "}
            Delivered to Your Door
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Discover local pizza shops near you, browse their menus, and order
            your favourites — from classic cheese to meat lovers and gourmet
            specialties — delivered hot and fast.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/browse-menu"
              className={cn(buttonVariants({ size: "lg" }))}
            >
              Explore Pizza Menu
              <ArrowRight className="size-4" />
            </Link>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Bike className="size-4 text-primary" />
              Delivery in as little as 30 minutes
            </span>
          </div>
        </div>

        <div className="relative mx-auto flex aspect-square w-full max-w-md items-center justify-center rounded-full bg-gradient-to-br from-secondary via-accent to-primary/20">
          <div className="flex size-56 items-center justify-center rounded-full bg-primary/10 sm:size-72">
            <Pizza
              className="size-28 text-primary sm:size-36"
              strokeWidth={1.25}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
