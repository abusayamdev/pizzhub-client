import { requireRole } from "@/lib/core/server";

// Async guard used inside a <Suspense> boundary by the role layouts.
// Next 16 prerenders the shell with the fallback, then this runs per
// request and redirects to /unauthorized when the role doesn't match.
export async function RoleGuard({
  role,
  children,
}: {
  role: string;
  children: React.ReactNode;
}) {
  await requireRole(role);
  return <>{children}</>;
}
