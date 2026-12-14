"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CreditCard,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  ShoppingBag,
  Crown,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

type DashboardUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
};

const linksByRole = {
  vendor: [
    { label: "Overview", href: "/dashboard/vendor", Icon: LayoutDashboard },
    { label: "My Menu Items", href: "/dashboard/vendor/menu-items", Icon: UtensilsCrossed },
    { label: "Add Menu Item", href: "/dashboard/vendor/add-menu-item", Icon: Plus },
    { label: "Customer Orders", href: "/dashboard/vendor/orders", Icon: ShoppingBag },
    { label: "Subscription", href: "/dashboard/vendor/subscription", Icon: Crown },
  ],
  customer: [
    { label: "Overview", href: "/dashboard/customer", Icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/customer/my-orders", Icon: ShoppingBag },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", Icon: LayoutDashboard },
    { label: "Manage Users", href: "/dashboard/admin/users", Icon: Users },
    { label: "Manage Menu Items", href: "/dashboard/admin/menu-items", Icon: UtensilsCrossed },
    { label: "Transactions", href: "/dashboard/admin/transactions", Icon: CreditCard },
  ],
};

const groupLabels: Record<string, string> = {
  vendor: "Vendor dashboard",
  customer: "Customer dashboard",
  admin: "Admin panel",
};

function getInitials(name?: string | null) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function DashboardSidebar({ user }: { user: DashboardUser | null }) {
  const pathname = usePathname();
  const router = useRouter();

  const role = user?.role ?? "customer";
  const links = linksByRole[role as keyof typeof linksByRole] ?? linksByRole.customer;

  async function handleLogout() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <Sidebar>
      <SidebarContent className="md:pt-16">
        <SidebarGroup>
          <SidebarGroupLabel>
            {groupLabels[role] ?? groupLabels.customer}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {links.map(({ label, href, Icon }) => (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton
                    render={<Link href={href} />}
                    isActive={pathname === href}
                    tooltip={label}
                  >
                    <Icon className="size-4" />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}

              <SidebarMenuItem>
                <SidebarMenuButton
                  render={<Link href="/dashboard/profile-settings" />}
                  isActive={pathname === "/dashboard/profile-settings"}
                  tooltip="Profile Settings"
                >
                  <Settings className="size-4" />
                  <span>Profile Settings</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        {user ? (
          <>
            <div className="flex items-center gap-2.5 px-2 py-1.5">
              <Avatar className="size-8">
                {user.image && <AvatarImage src={user.image} alt={user.name ?? ""} />}
                <AvatarFallback className="text-xs font-semibold">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium leading-tight">
                  {user.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </div>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={handleLogout} tooltip="Logout">
                  <LogOut className="size-4" />
                  <span>Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </>
        ) : (
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton render={<Link href="/sign-in" />}>
                <span>Sign In</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
