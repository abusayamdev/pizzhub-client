import { Leaf, Pizza } from "lucide-react";

// Elevated auth page frame: the card is centred in the viewport height
// so the page fits one screen without a big empty gap at the bottom.
// Faint pizza/leaf doodles sit in the corners and layered red sauce
// waves close the page at the bottom (global footer hidden here).
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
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

      {/* pt for breathing room, pb leaves room for the wave so the
          centred card never slides underneath it */}
      <div className="relative mx-auto flex w-full max-w-6xl flex-1 items-center px-4 pb-16 pt-6 sm:px-6">
        <div className="w-full">{children}</div>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 w-full">
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block h-12 w-full text-orange-500/50 sm:h-16"
        >
          <path
            d="M0,72 C240,120 480,16 720,56 C960,96 1200,128 1440,56 L1440,120 L0,120 Z"
            fill="currentColor"
          />
        </svg>
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="-mt-8 block h-12 w-full text-primary sm:-mt-11 sm:h-16"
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
