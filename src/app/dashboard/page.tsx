import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/core/server";

// Single entry point after login (also the Google OAuth callback).
// Vendors and admins go to their dashboards. Customers go to the
// homepage right after login (?from=login), but to their dashboard
// when they open /dashboard themselves (e.g. the navbar link).
async function DashboardRedirect({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { from } = await searchParams;
  const session = await getSession();

  if (!session) {
    redirect("/sign-in");
  }

  const role = session.user?.role as string | undefined;
  if (role === "vendor") redirect("/dashboard/vendor");
  if (role === "admin") redirect("/dashboard/admin");
  redirect(from === "login" ? "/" : "/dashboard/customer");
  return null;
}

export default function DashboardIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading your dashboard…
        </p>
      }
    >
      <DashboardRedirect searchParams={searchParams} />
    </Suspense>
  );
}
