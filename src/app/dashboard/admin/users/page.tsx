import { Suspense } from "react";
import { getSession } from "@/lib/core/server";
import { getUsers } from "@/lib/api/user";
import type { ManagedUser } from "@/lib/types/user";
import { UsersTable } from "./_components/users-table";

// searchParams and the users load per request, so they run
// inside this boundary — the shell can paint instantly instead.
export default function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    role?: string;
    plan?: string;
    page?: string;
  }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading your dashboard…
        </p>
      }
    >
      <AdminUsersContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminUsersContent({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    role?: string;
    plan?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.role) query.set("role", params.role);
  if (params.plan) query.set("plan", params.plan);
  if (params.page) query.set("page", params.page);

  let users: ManagedUser[] = [];
  let loadError = "";
  let totalPages = 1;
  let currentPage = 1;

  try {
    const result = await getUsers(query.toString());
    if (result && Array.isArray(result.users)) {
      users = result.users;
      totalPages = result.totalPages || 1;
      currentPage = result.page || 1;
    } else {
      loadError = "Could not load users. Please try again.";
    }
  } catch (error) {
    // Redirects thrown by requireRole/authFetch must pass through.
    const digest = (error as { digest?: string })?.digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
    loadError = "Could not load users. Please try again.";
  }

  let currentUserId: string | undefined;
  try {
    const session = await getSession();
    currentUserId = session?.user?.id;
  } catch (error) {
    const digest = (error as { digest?: string })?.digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold sm:text-3xl">Manage Users</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        View all registered users, search or filter them, and block or
        unblock accounts.
      </p>

      <div className="mt-6">
        <UsersTable
          users={users}
          initialSearch={params.search ?? ""}
          initialRole={params.role ?? "all"}
          initialPlan={params.plan ?? "all"}
          currentUserId={currentUserId}
          loadError={loadError}
          totalPages={totalPages}
          currentPage={currentPage}
        />
      </div>
    </div>
  );
}
