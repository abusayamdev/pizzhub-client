import { Check, Flame, Pizza } from "lucide-react";

type AuthSidePanelProps = {
  badge: string;
  title: string;
  description: string;
  points: string[];
};

// Dark branded panel shown on the left of Sign In / Sign Up pages.
export function AuthSidePanel({
  badge,
  title,
  description,
  points,
}: AuthSidePanelProps) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-gradient-to-br from-[#2d1e15] via-[#221610] to-[#160f0a] p-8 text-[#fff7ea] sm:p-10">
      <Pizza
        className="pointer-events-none absolute -bottom-12 -right-12 size-64 rotate-12 text-white/5"
        strokeWidth={1}
      />

      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-orange-500 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
        <Flame className="size-3.5" />
        {badge}
      </span>

      <h2 className="mt-6 font-heading text-3xl font-bold leading-tight">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-white/70">
        {description}
      </p>

      <ul className="mt-auto hidden space-y-3 pt-12 sm:block">
        {points.map((point) => (
          <li key={point} className="flex items-start gap-2.5 text-sm text-white/85">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-orange-500/25 text-orange-400">
              <Check className="size-3" strokeWidth={3} />
            </span>
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}
