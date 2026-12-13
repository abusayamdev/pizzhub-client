import { Suspense } from "react";
import { RoleGuard } from "../role-guard";

// Only vendors can open any /dashboard/vendor/* route — even by
// typing the URL manually, a customer/admin session is redirected.
export default function VendorDashboardLayout({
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
      <RoleGuard role="vendor">{children}</RoleGuard>
    </Suspense>
  );
}
