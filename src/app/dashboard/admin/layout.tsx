import { Suspense } from "react";
import { RoleGuard } from "../role-guard";

// Only admins can open any /dashboard/admin/* route.
export default function AdminDashboardLayout({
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
      <RoleGuard role="admin">{children}</RoleGuard>
    </Suspense>
  );
}
