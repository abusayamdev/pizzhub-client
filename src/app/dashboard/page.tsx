import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/core/server";

// Single entry point after login (also the Google OAuth callback):
// send each user to their own role dashboard.
async function DashboardRedirect() {
  const session = await getSession();

  if (!session) {
    redirect("/sign-in");
  }

  const role = session.user?.role as string | undefined;
  redirect(
    role === "vendor"
      ? "/dashboard/vendor"
      : role === "admin"
        ? "/dashboard/admin"
        : "/dashboard/customer"
  );
  return null;
}

export default function DashboardIndexPage() {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading your dashboard…
        </p>
      }
    >
      <DashboardRedirect />
    </Suspense>
  );
}
