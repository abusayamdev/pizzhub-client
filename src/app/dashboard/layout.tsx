import { Suspense } from "react";
import { getSession } from "@/lib/core/server";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

// Sidebar + top bar shell. Session is loaded here so the sidebar
// can show links for the signed-in user's role.
async function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  const user = session?.user
    ? {
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
        role: session.user.role as string | undefined,
      }
    : null;

  return (
    <SidebarProvider>
      <DashboardSidebar user={user} />
      <SidebarInset className="min-w-0">
        <header className="flex h-14 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          <span className="font-heading font-semibold">Dashboard</span>
        </header>
        <main className="mx-auto w-full max-w-7xl min-w-0 px-4 py-8 sm:px-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading dashboard…
        </p>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
