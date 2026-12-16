"use client";

import { useState } from "react";
import Image from "next/image";
import { Pizza } from "lucide-react";
import { cn } from "@/lib/utils";

// Main photo with a counter overlay and clickable thumbnails underneath.
export function ItemGallery({
  images,
  itemName,
}: {
  images: string[];
  itemName: string;
}) {
  const [selected, setSelected] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center rounded-3xl border bg-muted sm:h-96 lg:h-[430px]">
        <Pizza className="size-16 text-muted-foreground" strokeWidth={1.25} />
      </div>
    );
  }

  return (
    <div>
      <div className="relative h-72 overflow-hidden rounded-3xl border bg-muted shadow-sm sm:h-96 lg:h-[430px]">
        <Image
          src={images[selected]}
          alt={itemName}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 58vw"
          className="object-cover"
        />
        {images.length > 1 && (
          <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            {selected + 1} / {images.length}
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-3">
          {images.map((url, index) => (
            <button
              key={`${url}-${index}`}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`View photo ${index + 1}`}
              aria-pressed={selected === index}
              className={cn(
                "relative h-20 w-24 overflow-hidden rounded-xl border bg-muted transition",
                selected === index
                  ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                  : "opacity-70 hover:opacity-100"
              )}
            >
              <Image
                src={url}
                alt=""
                fill
                sizes="96px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
