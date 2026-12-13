import { Suspense } from "react";
import { RoleGuard } from "../role-guard";

// Only customers can open any /dashboard/customer/* route.
export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading your dashboard…
        </p>
      }
    >
      <RoleGuard role="customer">{children}</RoleGuard>
    </Suspense>
  );
}
