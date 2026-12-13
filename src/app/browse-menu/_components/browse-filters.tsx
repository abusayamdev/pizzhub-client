"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { MENU_CATEGORIES } from "@/lib/types/menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type BrowseFiltersProps = {
  locations: string[];
  initialSearch: string;
  initialCategory: string;
  initialLocation: string;
  initialSort: string;
};

export function BrowseFilters({
  locations,
  initialSearch,
  initialCategory,
  initialLocation,
  initialSort,
}: BrowseFiltersProps) {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory || "all");
  const [location, setLocation] = useState(initialLocation || "all");
  const [sort, setSort] = useState(initialSort || "default");

  // Filters live in the URL search params, so the server can render
  // the matching items and the view survives refresh / sharing.
  function applyFilters(next: {
    search: string;
    category: string;
    location: string;
    sort: string;
  }) {
    const params = new URLSearchParams();
    if (next.search.trim()) params.set("search", next.search.trim());
    if (next.category !== "all") params.set("category", next.category);
    if (next.location !== "all") params.set("location", next.location);
    if (next.sort !== "default") params.set("sort", next.sort);
    const qs = params.toString();
    router.push(`/browse-menu${qs ? `?${qs}` : ""}`);
  }

  return (
    <form
      className="flex flex-col gap-2 lg:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        applyFilters({ search: searchInput, category, location, sort });
      }}
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search pizzas by name…"
          className="h-10 rounded-xl bg-card pl-9"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
      </div>

      <Select
        value={category}
        onValueChange={(value) => {
          if (!value) return;
          setCategory(value);
          applyFilters({ search: searchInput, category: value, location, sort });
        }}
      >
        <SelectTrigger className="h-10 w-full rounded-xl bg-card lg:w-52">
          <SelectValue>
              {(value) =>
                !value || value === "all" ? "All categories" : String(value)
              }
            </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All categories</SelectItem>
          {MENU_CATEGORIES.map((c) => (
            <SelectItem key={c} value={c}>
              {c}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={location}
        onValueChange={(value) => {
          if (!value) return;
          setLocation(value);
          applyFilters({ search: searchInput, category, location: value, sort });
        }}
      >
        <SelectTrigger className="h-10 w-full rounded-xl bg-card lg:w-44">
          <SelectValue>
              {(value) =>
                !value || value === "all" ? "All locations" : String(value)
              }
            </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All locations</SelectItem>
          {locations.map((loc) => (
            <SelectItem key={loc} value={loc}>
              {loc}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={sort}
        onValueChange={(value) => {
          if (!value) return;
          setSort(value);
          applyFilters({ search: searchInput, category, location, sort: value });
        }}
      >
        <SelectTrigger className="h-10 w-full rounded-xl bg-card lg:w-48">
          <SelectValue>
              {(value) =>
                !value || value === "default"
                  ? "Recommended"
                  : value === "price-asc"
                    ? "Price: Low to High"
                    : "Price: High to Low"
              }
            </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="default">Recommended</SelectItem>
          <SelectItem value="price-asc">Price: Low to High</SelectItem>
          <SelectItem value="price-desc">Price: High to Low</SelectItem>
        </SelectContent>
      </Select>

      <Button type="submit" className="h-10 rounded-xl px-6">
        Search
      </Button>
    </form>
  );
}
