"use client";

import { useState } from "react";
import Image from "next/image";
import { Pizza } from "lucide-react";
import { cn } from "@/lib/utils";

// Main photo with clickable thumbnails underneath.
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
      <div className="flex h-80 items-center justify-center rounded-3xl border bg-muted sm:h-[420px]">
        <Pizza className="size-16 text-muted-foreground" strokeWidth={1.25} />
      </div>
    );
  }

  return (
    <div>
      <div className="relative h-80 overflow-hidden rounded-3xl border bg-muted sm:h-[420px]">
        <Image
          src={images[selected]}
          alt={itemName}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>

      {images.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-3">
          {images.map((url, index) => (
            <button
              key={`${url}-${index}`}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`View photo ${index + 1}`}
              className={cn(
                "relative h-20 w-24 overflow-hidden rounded-xl transition",
                selected === index
                  ? "ring-2 ring-primary ring-offset-2"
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
