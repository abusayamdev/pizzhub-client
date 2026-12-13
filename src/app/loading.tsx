import { Pizza } from "lucide-react";

export default function LoadingPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-muted-foreground">
      <Pizza className="size-10 animate-pulse text-primary" />
      <p className="text-sm font-medium">Loading PizzaHub…</p>
    </div>
  );
}
