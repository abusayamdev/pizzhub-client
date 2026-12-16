import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Rocket,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getFeaturedMenuItems } from "@/lib/api/menu";
import { getFavoriteIds } from "@/lib/api/favorites";
import type { MenuItem } from "@/lib/types/menu";
import {
  CategoriesSection,
  FeaturedSection,
  HowItWorksSection,
  WhyChooseSection,
} from "@/components/home/home-sections";

const features = [
  { Icon: Truck, label: "Fast Delivery" },
  { Icon: ShieldCheck, label: "Secure Payment" },
  { Icon: Award, label: "Premium Vendors" },
];

async function FeaturedLoader() {
  let featuredItems: MenuItem[] = [];
  let favoriteIds: string[] = [];
  try {
    const result = await getFeaturedMenuItems();
    if (Array.isArray(result)) featuredItems = result;
  } catch {
    featuredItems = [];
  }
  try {
    favoriteIds = await getFavoriteIds();
  } catch {
    favoriteIds = [];
  }
  return (
    <FeaturedSection items={featuredItems} favoriteIds={favoriteIds} />
  );
}

export default function HomePage() {
  return (
    <>
    <section className="relative overflow-hidden bg-[#170d07] text-white">
      <Image
        src="/images/PizzaHub_Hero_Cheese_Pull_Pizza.jpg"
        alt="A slice of pepperoni pizza being lifted with stretching melted cheese"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[70%_center]"
      />
      <div className="absolute inset-0 bg-black/25" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#170d07]/95 via-[#170d07]/75 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/40 to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-4 py-1.5 text-sm font-medium backdrop-blur">
            <Rocket className="size-4 text-red-400" />
            Order • Track • Deliver
          </span>

          <h1 className="mt-6 font-heading text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
            Hot, Fresh &amp; Delicious
            <br />
            <span className="relative inline-block whitespace-nowrap bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
              Pizza
              <svg
                aria-hidden="true"
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
                className="absolute -bottom-1 left-0 h-3 w-full text-amber-500"
              >
                <path
                  d="M2 8 C 50 2 140 2 198 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>{" "}
            at Your Doorstep
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
            Discover local pizzerias, explore a variety of pizzas, place your
            order, and get it delivered fast to your doorstep.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/browse-menu"
              className={cn(
                buttonVariants({ size: "lg" }),
                "group h-12 rounded-xl bg-gradient-to-r from-red-700 to-red-500 px-7 text-base text-white shadow-lg shadow-red-950/40 hover:from-red-800 hover:to-red-600 hover:text-white"
              )}
            >
              Explore Pizza Menu
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>

            <Link
              href="/sign-up?role=vendor"
              className={cn(
                buttonVariants({ variant: "secondary", size: "lg" }),
                "h-12 rounded-xl bg-white px-7 text-base text-stone-900 hover:bg-white/90"
              )}
            >
              <Store className="size-5" />
              Become a Vendor
            </Link>
          </div>

          <div className="mt-14 flex flex-wrap gap-x-10 gap-y-6">
            {features.map(({ Icon, label }, index) => (
              <div
                key={label}
                className={cn(
                  "flex flex-col gap-2",
                  index > 0 && "sm:border-l sm:border-white/15 sm:pl-10"
                )}
              >
                <Icon className="size-7 text-amber-400" strokeWidth={1.75} />
                <span className="text-sm font-semibold">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>

    <Suspense
      fallback={
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="text-muted-foreground">Loading featured items…</p>
        </section>
      }
    >
      <FeaturedLoader />
    </Suspense>
    <CategoriesSection />
    <WhyChooseSection />
    <HowItWorksSection />
    </>
  );
}
