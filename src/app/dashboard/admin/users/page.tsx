import { getSession } from "@/lib/core/server";
import { getUsers } from "@/lib/api/user";
import type { ManagedUser } from "@/lib/types/user";
import { UsersTable } from "./_components/users-table";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; role?: string }>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.role) query.set("role", params.role);

  let users: ManagedUser[] = [];
  let loadError = "";

  try {
    const result = await getUsers(query.toString());
    if (Array.isArray(result)) {
      users = result;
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
      <h1 className="font-heading text-3xl font-bold">Manage Users</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        View all registered users, search or filter them, and block or
        unblock accounts.
      </p>

      <div className="mt-6">
        <UsersTable
          users={users}
          initialSearch={params.search ?? ""}
          initialRole={params.role ?? "all"}
          currentUserId={currentUserId}
          loadError={loadError}
        />
      </div>
    </div>
  );
}
