import type { ReactNode } from "react";
import Image from "next/image";
import { Flame, Pizza } from "lucide-react";

type AuthSidePanelProps = {
  badge: string;
  badgeIcon?: ReactNode;
  title: ReactNode;
  description: string;
  points: { icon: ReactNode; text: string }[];
  // Photo from public/images shown between the text and the checklist.
  imageSrc?: string;
  imageAlt?: string;
  // Some source photos are letterboxed with dark bars — scale to crop them out.
  imageClassName?: string;
};

// Dark branded panel shown on the left of Sign In / Sign Up pages.
export function AuthSidePanel({
  badge,
  badgeIcon,
  title,
  description,
  points,
  imageSrc,
  imageAlt = "",
  imageClassName = "object-cover",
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
        {imageSrc && (
          <div className="relative mb-8 mt-8 hidden h-48 overflow-hidden rounded-2xl sm:block lg:h-56">
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className={imageClassName}
            />
          </div>
        )}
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
