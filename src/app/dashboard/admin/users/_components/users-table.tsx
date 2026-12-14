"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Ban,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MoreVertical,
  Search,
  Trash2,
  Unlock,
} from "lucide-react";
import { deleteUser, setUserBlocked, setUserRole } from "@/lib/api/user";
import type { ManagedUser } from "@/lib/types/user";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function getInitials(name?: string) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

type UsersTableProps = {
  users: ManagedUser[];
  initialSearch: string;
  initialRole: string;
  initialPlan?: string;
  currentUserId?: string;
  loadError?: string;
  totalPages?: number;
  currentPage?: number;
};

export function UsersTable({
  users,
  initialSearch,
  initialRole,
  initialPlan = "all",
  currentUserId,
  loadError = "",
  totalPages = 1,
  currentPage = 1,
}: UsersTableProps) {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [roleFilter, setRoleFilter] = useState(initialRole || "all");
  const [planFilter, setPlanFilter] = useState(initialPlan || "all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [userToDelete, setUserToDelete] = useState<ManagedUser | null>(null);
  const [roleBusyId, setRoleBusyId] = useState<string | null>(null);

  function applyFilters(
    nextSearch: string,
    nextRole: string,
    nextPlan: string
  ) {
    const params = new URLSearchParams();
    if (nextSearch.trim()) params.set("search", nextSearch.trim());
    if (nextRole !== "all") params.set("role", nextRole);
    if (nextPlan !== "all") params.set("plan", nextPlan);
    const qs = params.toString();
    router.push(`/dashboard/admin/users${qs ? `?${qs}` : ""}`);
  }

  function applyPage(page: number) {
    const params = new URLSearchParams();
    if (initialSearch.trim()) params.set("search", initialSearch.trim());
    if (initialRole !== "all") params.set("role", initialRole);
    if (initialPlan !== "all") params.set("plan", initialPlan);
    params.set("page", String(page));
    router.push(`/dashboard/admin/users?${params.toString()}`);
  }

  async function handleToggleBlock(user: ManagedUser) {
    const nextBlocked = !user.isBlocked;
    setBusyId(user._id);
    try {
      const result = await setUserBlocked(user._id, nextBlocked);
      if (result?.acknowledged) {
        toast.success(
          nextBlocked
            ? `${user.name ?? "User"} has been blocked.`
            : `${user.name ?? "User"} has been unblocked.`
        );
        router.refresh();
      } else {
        toast.error(result?.message || "Could not update this user.");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleRoleChange(user: ManagedUser, nextRole: string) {
    if (!nextRole || nextRole === user.role) return;
    setRoleBusyId(user._id);
    try {
      const result = await setUserRole(user._id, nextRole);
      if (result?.acknowledged) {
        toast.success(
          `${user.name ?? "User"} is now a ${nextRole}.`
        );
        router.refresh();
      } else {
        toast.error(result?.message || "Could not change this role.");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setRoleBusyId(null);
    }
  }

  async function handleDeleteUser(user: ManagedUser) {
    setDeletingId(user._id);
    try {
      const result = await deleteUser(user._id);
      if (result?.deletedCount > 0) {
        toast.success(`${user.name ?? "User"} has been deleted.`);
        router.refresh();
      } else {
        toast.error(result?.message || "Could not delete this user.");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          applyFilters(searchInput, roleFilter, planFilter);
        }}
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name or email…"
            className="h-10 rounded-xl bg-card pl-9"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <Select
          value={roleFilter}
          onValueChange={(value) => {
            if (!value) return;
            setRoleFilter(value);
            applyFilters(searchInput, value, planFilter);
          }}
        >
          <SelectTrigger className="h-10 w-full rounded-xl bg-card capitalize sm:w-44">
            <SelectValue>
              {(value) =>
                !value || value === "all" ? "All roles" : String(value)
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            <SelectItem value="customer">Customer</SelectItem>
            <SelectItem value="vendor">Vendor</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={planFilter}
          onValueChange={(value) => {
            if (!value) return;
            setPlanFilter(value);
            applyFilters(searchInput, roleFilter, value);
          }}
        >
          <SelectTrigger className="h-10 w-full rounded-xl bg-card capitalize sm:w-44">
            <SelectValue>
              {(value) =>
                !value || value === "all" ? "All plans" : String(value)
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All plans</SelectItem>
            <SelectItem value="premium">Premium</SelectItem>
            <SelectItem value="free">Free</SelectItem>
          </SelectContent>
        </Select>

        <Button type="submit" className="h-10 rounded-xl">
          Search
        </Button>
      </form>

      {loadError && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {loadError}
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border">
        <Table className="min-w-[680px] [&_td]:px-2.5 [&_th]:px-2.5">
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Subscription</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-10 text-center text-muted-foreground"
                >
                  No users found.
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => {
                const isOwnAccount = user._id === currentUserId;
                // An expired premium period shows as Expired, not Premium.
                const premiumExpired =
                  user.subscriptionPlan === "premium" &&
                  !!user.subscriptionExpiresAt &&
                  new Date(user.subscriptionExpiresAt) <= new Date();
                return (
                  <TableRow key={user._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          {user.image && (
                            <AvatarImage src={user.image} alt={user.name ?? ""} />
                          )}
                          <AvatarFallback className="text-xs font-semibold">
                            {getInitials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{user.name}</p>
                          <p className="truncate text-xs text-muted-foreground">
                            {user.email}
                          </p>
                          {user.businessName && (
                            <p className="truncate text-xs text-muted-foreground">
                              {user.businessName}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {isOwnAccount ? (
                        <Badge variant="default" className="capitalize">
                          {user.role}
                        </Badge>
                      ) : (
                        <Select
                          value={user.role ?? "customer"}
                          disabled={roleBusyId === user._id}
                          onValueChange={(value) => {
                            if (value) handleRoleChange(user, value);
                          }}
                        >
                          <SelectTrigger className="h-9 w-28 rounded-lg capitalize">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="customer">Customer</SelectItem>
                            <SelectItem value="vendor">Vendor</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </TableCell>
                    <TableCell>
                      {user.role === "vendor" ? (
                        <Badge
                          variant={
                            user.subscriptionPlan === "premium" &&
                            !premiumExpired
                              ? "default"
                              : "outline"
                          }
                          className={
                            premiumExpired
                              ? "capitalize text-muted-foreground"
                              : "capitalize"
                          }
                        >
                          {premiumExpired
                            ? "Expired"
                            : (user.subscriptionPlan ?? "free")}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>{formatDate(user.createdAt)}</TableCell>
                    <TableCell>
                      <Badge variant={user.isBlocked ? "destructive" : "secondary"}>
                        {user.isBlocked ? "Blocked" : "Active"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {isOwnAccount ? (
                        <span className="text-xs text-muted-foreground">You</span>
                      ) : (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="h-8 w-8 p-0"
                                aria-label="User actions"
                              >
                                <MoreVertical className="size-4" />
                              </Button>
                            }
                          />
                          <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuItem
                              disabled={busyId === user._id}
                              onClick={() => handleToggleBlock(user)}
                            >
                              {busyId === user._id ? (
                                <Loader2 className="size-4 animate-spin" />
                              ) : user.isBlocked ? (
                                <Unlock className="size-4" />
                              ) : (
                                <Ban className="size-4" />
                              )}
                              {user.isBlocked ? "Unblock" : "Block"}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              disabled={deletingId === user._id}
                              onClick={() => setUserToDelete(user)}
                              className="text-destructive focus:text-destructive [&_svg]:text-destructive"
                            >
                              <Trash2 className="size-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 rounded-lg px-3"
            disabled={currentPage <= 1}
            onClick={() => applyPage(currentPage - 1)}
          >
            <ChevronLeft className="size-4" />
            Prev
          </Button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <Button
              key={page}
              type="button"
              size="sm"
              variant={page === currentPage ? "default" : "outline"}
              className="h-9 w-9 rounded-lg p-0"
              onClick={() => applyPage(page)}
            >
              {page}
            </Button>
          ))}

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 rounded-lg px-3"
            disabled={currentPage >= totalPages}
            onClick={() => applyPage(currentPage + 1)}
          >
            Next
            <ChevronRight className="size-4" />
          </Button>
        </div>
      )}

      <AlertDialog
        open={userToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setUserToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this user?</AlertDialogTitle>
            <AlertDialogDescription>
              {userToDelete?.name} ({userToDelete?.email}) will be
              permanently removed and signed out. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (userToDelete) handleDeleteUser(userToDelete);
              }}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {userToDelete && deletingId === userToDelete._id
                ? "Deleting…"
                : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
