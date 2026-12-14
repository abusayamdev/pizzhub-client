import { Suspense } from "react";
import { getAdminMenuItems } from "@/lib/api/menu";
import type { MenuItem } from "@/lib/types/menu";
import { AdminMenuItemsTable } from "./_components/admin-menu-items-table";

// searchParams and the items load per request, so they run
// inside this boundary — the shell can paint instantly instead.
export default function AdminMenuItemsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string; category?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading your dashboard…
        </p>
      }
    >
      <AdminMenuItemsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminMenuItemsContent({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string; category?: string }>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.status) query.set("status", params.status);
  if (params.category) query.set("category", params.category);

  let items: MenuItem[] = [];
  let loadError = "";

  try {
    const result = await getAdminMenuItems(query.toString());
    if (Array.isArray(result)) {
      items = result;
    } else {
      loadError = "Could not load menu items. Please try again.";
    }
  } catch (error) {
    const digest = (error as { digest?: string })?.digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
    loadError = "Could not load menu items. Please try again.";
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold sm:text-3xl">Manage Menu Items</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Review vendor submissions, approve or reject items, change status
        and remove anything inappropriate.
      </p>

      <div className="mt-6">
        <AdminMenuItemsTable
          items={items}
          initialSearch={params.search ?? ""}
          initialStatus={params.status ?? "all"}
          initialCategory={params.category ?? "all"}
          loadError={loadError}
        />
      </div>
    </div>
  );
}
