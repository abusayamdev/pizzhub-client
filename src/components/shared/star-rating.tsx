"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

const starSizes = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
};

type StarRatingProps = {
  rating: number;
  size?: keyof typeof starSizes;
  className?: string;
};

// Static five-star display with a clipped fill for fractional ratings.
export function StarRating({
  rating,
  size = "md",
  className,
}: StarRatingProps) {
  const safeRating = Math.max(0, Math.min(5, rating || 0));
  const percent = (safeRating / 5) * 100;
  const starClass = starSizes[size];

  return (
    <span
      role="img"
      aria-label={`${safeRating.toFixed(1)} out of 5 stars`}
      className={cn("relative inline-flex shrink-0", className)}
    >
      <span className="flex gap-0.5 text-stone-300 dark:text-stone-600">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star key={index} className={cn(starClass, "shrink-0 fill-current")} />
        ))}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 flex gap-0.5 overflow-hidden text-amber-500"
        style={{ width: `${percent}%` }}
      >
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={cn(starClass, "shrink-0 fill-current")}
          />
        ))}
      </span>
    </span>
  );
}

type StarRatingInputProps = {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  size?: keyof typeof starSizes;
  className?: string;
};

// Interactive star picker used in the review form.
export function StarRatingInput({
  value,
  onChange,
  disabled = false,
  size = "lg",
  className,
}: StarRatingInputProps) {
  const [hovered, setHovered] = useState(0);
  const shown = hovered || value;
  const starClass = starSizes[size];

  return (
    <div
      role="radiogroup"
      aria-label="Your rating"
      className={cn("inline-flex items-center gap-1", className)}
      onMouseLeave={() => setHovered(0)}
    >
      {Array.from({ length: 5 }).map((_, index) => {
        const starValue = index + 1;
        const active = starValue <= shown;
        return (
          <button
            key={starValue}
            type="button"
            role="radio"
            aria-checked={value === starValue}
            aria-label={`Rate ${starValue} out of 5 stars`}
            disabled={disabled}
            onMouseEnter={() => setHovered(starValue)}
            onFocus={() => setHovered(starValue)}
            onBlur={() => setHovered(0)}
            onClick={() => onChange(starValue)}
            className="rounded-md p-0.5 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Star
              className={cn(
                starClass,
                "transition-colors",
                active
                  ? "fill-amber-500 text-amber-500"
                  : "fill-transparent text-stone-300 dark:text-stone-600"
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
