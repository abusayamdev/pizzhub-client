import { Skeleton } from "@/components/ui/skeleton";

export default function ItemDetailsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Skeleton className="h-4 w-64 max-w-full" />

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.95fr)] lg:gap-10">
        <div>
          <Skeleton className="h-72 w-full rounded-3xl sm:h-96 lg:h-[430px]" />
          <Skeleton className="mt-6 h-36 w-full rounded-2xl" />
        </div>
        <div>
          <Skeleton className="h-[520px] w-full rounded-2xl" />
        </div>
      </div>

      <Skeleton className="mt-12 h-80 w-full rounded-2xl" />
    </div>
  );
}
