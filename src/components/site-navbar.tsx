"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const publicLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Menu", href: "/browse-menu" },
];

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

function dashboardHrefForRole(role?: string | null) {
  if (role === "vendor") return "/dashboard/vendor";
  if (role === "admin") return "/dashboard/admin";
  return "/dashboard/customer";
}

function SiteNavbarInner() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session, isPending } = useSession();

  // Auth pages use their own card header (elevated design) — hide the
  // global navbar there so the page doesn't show two navbars.
  if (
    pathname === "/sign-in" ||
    pathname === "/sign-up" ||
    pathname === "/reset-password"
  ) {
    return null;
  }

  const user = session?.user;
  const role = user?.role as string | undefined;
  const dashboardHref = dashboardHrefForRole(role);

  // Logged-in users also get a Dashboard shortcut in the main nav.
  // It points at /dashboard, which forwards to their own role's home.
  const navLinks = user
    ? [...publicLinks, { label: "Dashboard", href: "/dashboard" }]
    : publicLinks;

  async function handleLogout() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  const navLinkClass = (href: string) =>
    cn(
      "rounded-md px-3 py-2 text-sm font-medium transition-colors",
      pathname === href || pathname?.startsWith(`${href}/`)
        ? "text-primary"
        : "text-foreground/80 hover:text-primary"
    );

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="relative block size-9 shrink-0 overflow-hidden rounded-lg bg-black">
            <Image
              src="/images/logo.png"
              alt=""
              fill
              sizes="36px"
              className="scale-[2.2] object-cover object-[50%_32%]"
            />
          </span>
          <span className="font-heading text-xl font-bold tracking-tight">
            Pizza<span className="text-primary">Hub</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={navLinkClass(link.href)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right side changes with auth state — this updates immediately
            because useSession re-renders on sign-in/sign-out. */}
        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          {isPending ? (
            <div className="h-9 w-40 animate-pulse rounded-md bg-muted" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-muted">
                <Avatar className="size-8">
                  {user.image && (
                    <AvatarImage src={user.image} alt={user.name ?? ""} />
                  )}
                  <AvatarFallback className="text-xs font-semibold">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
                <span className="max-w-32 truncate text-sm font-medium">
                  {user.name}
                </span>
                <ChevronDown className="size-4 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>
                    <span className="block truncate">{user.name}</span>
                    <span className="block truncate text-xs font-normal text-muted-foreground">
                      {user.email}
                    </span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push(dashboardHref)}>
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => router.push("/dashboard/profile-settings")}
                >
                  <Settings className="size-4" />
                  Profile Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="size-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Link
                href="/sign-in"
                className={cn(buttonVariants({ variant: "ghost" }))}
              >
                Sign In
              </Link>
              <Link href="/sign-up" className={cn(buttonVariants())}>
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Toggle menu"
          onClick={() => setMobileOpen((open) => !open)}
          className="inline-flex size-9 items-center justify-center rounded-md hover:bg-muted md:hidden"
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-border px-4 py-3 md:hidden">
          <nav className="flex flex-col">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={navLinkClass(link.href)}
              >
                {link.label}
              </Link>
            ))}

            <div className="mt-3 flex items-center justify-between border-t border-border px-1 pt-3">
              <span className="text-sm font-medium">Theme</span>
              <ThemeToggle />
            </div>

            {!isPending && user && (
              <div className="mt-3 space-y-2 border-t border-border pt-3">
                <div className="flex items-center gap-2 px-1">
                  <Avatar className="size-8">
                    {user.image && (
                      <AvatarImage src={user.image} alt={user.name ?? ""} />
                    )}
                    <AvatarFallback className="text-xs font-semibold">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className={cn(buttonVariants({ variant: "outline" }), "w-full justify-start")}
                >
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </Link>
                <Link
                  href="/dashboard/profile-settings"
                  onClick={() => setMobileOpen(false)}
                  className={cn(buttonVariants({ variant: "outline" }), "w-full justify-start")}
                >
                  <Settings className="size-4" />
                  Profile Settings
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className={cn(buttonVariants({ variant: "ghost" }), "w-full justify-start")}
                >
                  <LogOut className="size-4" />
                  Logout
                </button>
              </div>
            )}

            {!isPending && !user && (
              <div className="mt-3 flex gap-2">
                <Link
                  href="/sign-in"
                  onClick={() => setMobileOpen(false)}
                  className={cn(buttonVariants({ variant: "ghost" }), "flex-1")}
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  onClick={() => setMobileOpen(false)}
                  className={cn(buttonVariants(), "flex-1")}
                >
                  Sign Up
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

// Pathname and session only resolve at request time, so the inner
// navbar streams in inside a Suspense boundary.
export function SiteNavbar() {
  return (
    <Suspense fallback={<header className="h-16 border-b bg-background" />}>
      <SiteNavbarInner />
    </Suspense>
  );
}
