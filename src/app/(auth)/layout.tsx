import { Leaf, Pizza } from "lucide-react";

// Elevated auth page frame: faint pizza/leaf doodles in the corners and
// layered red sauce waves along the bottom (the global footer is hidden
// on auth routes, see SiteFooter).
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative overflow-hidden">
      <Pizza
        aria-hidden="true"
        className="pointer-events-none absolute -left-8 -top-8 size-44 -rotate-12 text-orange-500/10"
        strokeWidth={1.25}
      />
      <Leaf
        aria-hidden="true"
        className="pointer-events-none absolute right-24 top-4 size-20 rotate-45 text-orange-600/10"
        strokeWidth={1.25}
      />
      <Pizza
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 top-24 size-32 rotate-12 text-orange-500/10"
        strokeWidth={1.25}
      />

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-28 pt-8 sm:px-6 lg:pt-12">
        {children}
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 w-full">
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block h-14 w-full text-orange-500/50 sm:h-20"
        >
          <path
            d="M0,72 C240,120 480,16 720,56 C960,96 1200,128 1440,56 L1440,120 L0,120 Z"
            fill="currentColor"
          />
        </svg>
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="-mt-10 block h-14 w-full text-primary sm:-mt-14 sm:h-20"
        >
          <path
            d="M0,84 C260,124 520,28 760,64 C1000,100 1220,120 1440,64 L1440,120 L0,120 Z"
            fill="currentColor"
          />
        </svg>
      </div>
    </div>
  );
}
