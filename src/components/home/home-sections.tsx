import Image from "next/image";
import Link from "next/link";
import {
  Beef,
  ChefHat,
  Cookie,
  CupSoda,
  Headphones,
  Leaf,
  Pizza,
  Search,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Timer,
  Truck,
} from "lucide-react";
import type { MenuItem } from "@/lib/types/menu";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MenuItemCard } from "./menu-item-card";
import { Reveal } from "./reveal";

function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={align === "center" ? "text-center" : ""}>
      <p className="text-sm font-bold uppercase tracking-widest text-primary">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-3 max-w-xl text-muted-foreground",
            align === "center" && "mx-auto"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export function FeaturedSection({
  items,
  favoriteIds = [],
}: {
  items: MenuItem[];
  favoriteIds?: string[];
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Featured Menu"
            title="Featured Menu Items"
            description="Loved right now — top picks from premium vendors near you."
          />
          <Link
            href="/browse-menu"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "hidden h-10 rounded-xl px-5 sm:inline-flex"
            )}
          >
            View All Menu
          </Link>
        </div>
      </Reveal>

      {items.length > 0 ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <Reveal key={item._id} delay={i * 0.08} className="h-full">
              <MenuItemCard
                item={item}
                isFavorite={favoriteIds.includes(item._id)}
              />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed py-16 text-center text-muted-foreground">
          No featured items yet. Check back soon for fresh pizzas.
        </div>
      )}
    </section>
  );
}

const categories = [
  {
    name: "Classic Pizzas",
    Icon: Pizza,
    iconClass: "bg-red-100 text-red-600",
  },
  {
    name: "Vegetarian Pizzas",
    Icon: Leaf,
    iconClass: "bg-green-100 text-green-600",
  },
  {
    name: "Meat Lovers",
    Icon: Beef,
    iconClass: "bg-orange-100 text-orange-600",
  },
  {
    name: "Specialty / Gourmet Pizzas",
    Icon: ChefHat,
    iconClass: "bg-amber-100 text-amber-600",
  },
  {
    name: "Sides & Appetizers",
    Icon: Cookie,
    iconClass: "bg-rose-100 text-rose-600",
  },
  {
    name: "Beverages & Desserts",
    Icon: CupSoda,
    iconClass: "bg-violet-100 text-violet-600",
  },
];

export function CategoriesSection() {
  return (
    <section className="bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="Categories"
            title="Explore by Category"
            description="From timeless classics to gourmet specialties — pick a craving and dig in."
          />
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {categories.map(({ name, Icon, iconClass }, i) => (
            <Reveal key={name} delay={i * 0.06} className="h-full">
              <Link
                href={`/browse-menu?category=${encodeURIComponent(name)}`}
                className="group flex h-full flex-col items-center rounded-2xl border bg-card p-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <span
                  className={cn(
                    "flex size-14 items-center justify-center rounded-full transition-transform group-hover:scale-110",
                    iconClass
                  )}
                >
                  <Icon className="size-7" strokeWidth={1.75} />
                </span>
                <span className="mt-4 text-sm font-semibold leading-snug">
                  {name}
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const benefits = [
  {
    Icon: Truck,
    title: "Fast Delivery",
    description:
      "Your pizza leaves the oven and reaches your door while it's still piping hot.",
  },
  {
    Icon: ShieldCheck,
    title: "Secure Payment",
    description:
      "Vendors upgrade with Stripe Checkout, and orders stay safe from start to finish.",
  },
  {
    Icon: Tag,
    title: "Honest Local Prices",
    description:
      "Real menus from neighborhood pizzerias — no hidden surprises at checkout.",
  },
  {
    Icon: Headphones,
    title: "Everyday Support",
    description:
      "Order changed your mind? Track the status and cancel while it's still pending.",
  },
];

export function WhyChooseSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <div className="relative h-80 overflow-hidden rounded-[2rem] lg:h-[520px]">
            <Image
              src="/images/PizzaHub_Fresh_Ingredients.jpg"
              alt="Fresh tomatoes, basil and other pizza ingredients"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="scale-[1.6] object-cover"
            />
            <div className="absolute bottom-5 left-5 flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-lg">
              <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Timer className="size-5" />
              </span>
              <span>
                <span className="block font-heading font-bold leading-tight">
                  30 min average
                </span>
                <span className="block text-xs text-muted-foreground">
                  Hot at your doorstep
                </span>
              </span>
            </div>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <SectionHeading
              eyebrow="Why PizzaHub"
              title="Why Choose PizzaHub?"
              description="We bring your favorite local ovens together in one place — browse, order and follow every step until the doorbell rings."
            />
          </Reveal>

          <div className="mt-9 space-y-6">
            {benefits.map(({ Icon, title, description }, i) => (
              <Reveal key={title} delay={i * 0.08}>
                <div className="flex gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Icon className="size-5.5" strokeWidth={1.75} />
                  </span>
                  <span>
                    <span className="block font-heading font-semibold">
                      {title}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                      {description}
                    </span>
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const steps = [
  {
    Icon: Search,
    title: "Browse & Pick",
    description:
      "Search by name, filter by category or location, and compare prices from local shops.",
  },
  {
    Icon: ShoppingBag,
    title: "Order in Minutes",
    description:
      "Add your delivery date and address on the item page — no long forms, no phone calls.",
  },
  {
    Icon: Timer,
    title: "Track & Enjoy",
    description:
      "Follow your order from pending to accepted, then get it delivered while it's hot.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="border-y bg-card">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="How It Works"
            title="Ordered in Three Easy Steps"
            description="From craving to doorstep without the hassle."
          />
        </Reveal>

        <div className="relative mt-14 grid gap-10 md:grid-cols-3">
          <div
            aria-hidden="true"
            className="absolute left-[16%] right-[16%] top-10 hidden border-t-2 border-dashed border-primary/20 md:block"
          />
          {steps.map(({ Icon, title, description }, i) => (
            <Reveal key={title} delay={i * 0.12} className="h-full">
              <div className="relative text-center">
                <div className="relative mx-auto flex size-20 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon className="size-8" strokeWidth={1.75} />
                  <span className="absolute -right-1 -top-1 flex size-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-white shadow">
                    {i + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-heading text-xl font-semibold">
                  {title}
                </h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
