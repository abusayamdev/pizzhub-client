import type { ReactNode } from "react";
import { Flame, Pizza } from "lucide-react";

type AuthSidePanelProps = {
  badge: string;
  badgeIcon?: ReactNode;
  title: ReactNode;
  description: string;
  points: { icon: ReactNode; text: string }[];
};

// Flat pizza illustration (crust, cheese, pepperoni, basil) so the dark
// panel has a food visual without depending on an external photo.
const pepperoni = [
  { left: "22%", top: "18%", size: "18%" },
  { left: "58%", top: "12%", size: "15%" },
  { left: "74%", top: "34%", size: "19%" },
  { left: "16%", top: "52%", size: "16%" },
  { left: "46%", top: "44%", size: "20%" },
  { left: "70%", top: "66%", size: "15%" },
  { left: "34%", top: "74%", size: "17%" },
  { left: "56%", top: "80%", size: "13%" },
];

const basil = [
  { left: "40%", top: "26%", rotate: "rotate-45" },
  { left: "64%", top: "52%", rotate: "-rotate-12" },
  { left: "28%", top: "68%", rotate: "rotate-12" },
  { left: "80%", top: "54%", rotate: "rotate-45" },
];

function PizzaIllustration() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto my-8 hidden size-52 shrink-0 sm:block lg:size-60"
    >
      <div className="absolute inset-0 rounded-full bg-amber-600 shadow-2xl" />
      <div className="absolute inset-3 rounded-full bg-amber-300" />
      <div className="absolute inset-3 rounded-full bg-gradient-to-br from-amber-200/70 via-transparent to-amber-500/30" />
      {pepperoni.map((p, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-red-700/85 shadow-inner"
          style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
        />
      ))}
      {basil.map((b, i) => (
        <span
          key={i}
          className={`absolute h-2.5 w-4 rounded-[50%] bg-green-700 ${b.rotate}`}
          style={{ left: b.left, top: b.top }}
        />
      ))}
    </div>
  );
}

// Dark branded panel shown on the left of Sign In / Sign Up pages.
export function AuthSidePanel({
  badge,
  badgeIcon,
  title,
  description,
  points,
}: AuthSidePanelProps) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-[#2d1e15] via-[#221610] to-[#160f0a] p-8 text-[#fff7ea] sm:p-10">
      <Pizza
        className="pointer-events-none absolute -right-10 -top-10 size-44 rotate-12 text-white/5"
        strokeWidth={1}
      />

      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#ffdfb0] px-3.5 py-1.5 text-[11px] font-semibold text-[#7c4a12]">
        {badgeIcon ?? <Flame className="size-3.5" />}
        {badge}
      </span>

      <h2 className="mt-6 font-heading text-3xl font-bold leading-tight lg:text-4xl">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-white/70">
        {description}
      </p>

      <div className="mt-auto">
        <PizzaIllustration />
        <ul className="hidden space-y-3 sm:block">
          {points.map((point) => (
            <li
              key={point.text}
              className="flex items-start gap-2.5 text-sm text-white/85"
            >
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-orange-500/25 text-orange-400">
                {point.icon}
              </span>
              {point.text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
