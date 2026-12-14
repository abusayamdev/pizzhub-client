"use client";

import { useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { ChartDatum } from "@/lib/types/stats";

// Re-exported so existing imports from this file keep working;
// the type itself lives with the other stats types.
export type { ChartDatum } from "@/lib/types/stats";

function EmptyChart() {
  return (
    <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
      No data yet.
    </div>
  );
}

// Recharts measures its container in the browser, so render the
// charts only after mount — this avoids SSR hydration crashes.
function useMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

// Donut chart used for order/user breakdowns.
export function StatusPieChart({ data }: { data: ChartDatum[] }) {
  const mounted = useMounted();
  const visible = data.filter((d) => d.value > 0);

  if (!mounted) return <div className="h-72" aria-hidden="true" />;
  if (visible.length === 0) return <EmptyChart />;

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={visible}
            dataKey="value"
            nameKey="name"
            innerRadius={55}
            outerRadius={88}
            paddingAngle={3}
          >
            {visible.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

// Bar chart used for per-status counts.
export function StatusBarChart({ data }: { data: ChartDatum[] }) {
  const mounted = useMounted();

  if (!mounted) return <div className="h-72" aria-hidden="true" />;
  if (data.every((d) => d.value === 0)) return <EmptyChart />;

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="value" radius={[6, 6, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
