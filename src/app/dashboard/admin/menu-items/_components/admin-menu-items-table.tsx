"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Search, Trash2, UtensilsCrossed } from "lucide-react";
import {
  deleteAdminMenuItem,
  setAdminMenuItemStatus,
} from "@/lib/api/menu";
import {
  MENU_CATEGORIES,
  type MenuItem,
  type MenuItemStatus,
} from "@/lib/types/menu";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const allStatuses: MenuItemStatus[] = [
  "pending",
  "approved",
  "rejected",
  "inactive",
];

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

type AdminMenuItemsTableProps = {
  items: MenuItem[];
  initialSearch: string;
  initialStatus: string;
  initialCategory: string;
  loadError?: string;
};

export function AdminMenuItemsTable({
  items,
  initialSearch,
  initialStatus,
  initialCategory,
  loadError = "",
}: AdminMenuItemsTableProps) {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState(initialStatus || "all");
  const [categoryFilter, setCategoryFilter] = useState(
    initialCategory || "all"
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [itemToDelete, setItemToDelete] = useState<MenuItem | null>(null);

  function applyFilters(
    nextSearch: string,
    nextStatus: string,
    nextCategory: string
  ) {
    const params = new URLSearchParams();
    if (nextSearch.trim()) params.set("search", nextSearch.trim());
    if (nextStatus !== "all") params.set("status", nextStatus);
    if (nextCategory !== "all") params.set("category", nextCategory);
    const qs = params.toString();
    router.push(`/dashboard/admin/menu-items${qs ? `?${qs}` : ""}`);
  }

  async function handleStatusChange(item: MenuItem, nextStatus: string) {
    if (!nextStatus || nextStatus === item.status) return;
    setBusyId(item._id);
    try {
      const result = await setAdminMenuItemStatus(
        item._id,
        nextStatus as MenuItemStatus
      );
      if (result?.acknowledged) {
        toast.success(`${item.itemName} is now ${nextStatus}.`);
        router.refresh();
      } else {
        toast.error(result?.message || "Could not update this item.");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(item: MenuItem) {
    setDeletingId(item._id);
    try {
      const result = await deleteAdminMenuItem(item._id);
      if (result?.deletedCount > 0) {
        toast.success(`${item.itemName} deleted.`);
        router.refresh();
      } else {
        toast.error(result?.message || "Could not delete this item.");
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
        className="flex flex-col gap-2 lg:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          applyFilters(searchInput, statusFilter, categoryFilter);
        }}
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by item name…"
            className="h-10 rounded-xl bg-card pl-9"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={(value) => {
            if (!value) return;
            setStatusFilter(value);
            applyFilters(searchInput, value, categoryFilter);
          }}
        >
          <SelectTrigger className="h-10 w-full rounded-xl bg-card capitalize lg:w-44">
            <SelectValue>
              {(value) =>
                !value || value === "all" ? "All statuses" : String(value)
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {allStatuses.map((status) => (
              <SelectItem key={status} value={status} className="capitalize">
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={categoryFilter}
          onValueChange={(value) => {
            if (!value) return;
            setCategoryFilter(value);
            applyFilters(searchInput, statusFilter, value);
          }}
        >
          <SelectTrigger className="h-10 w-full rounded-xl bg-card lg:w-52">
            <SelectValue>
              {(value) =>
                !value || value === "all" ? "All categories" : String(value)
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {MENU_CATEGORIES.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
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
        <Table className="table-fixed [&_td]:overflow-hidden [&_td]:px-2.5 [&_th]:px-2.5">
          <colgroup>
            <col className="w-[25%]" />
            <col className="w-[18%]" />
            <col className="w-[8%]" />
            <col className="w-[15%]" />
            <col className="w-[12%]" />
            <col className="w-[22%]" />
          </colgroup>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead className="text-right">Status / Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center">
                  <span className="inline-flex flex-col items-center gap-2 text-muted-foreground">
                    <UtensilsCrossed className="size-8" />
                    No menu items found.
                  </span>
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow key={item._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg">
                        {item.images?.[0] ? (
                          <Image
                            src={item.images[0]}
                            alt={item.itemName}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-muted">
                            <UtensilsCrossed className="size-4 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{item.itemName}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {item.category}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {item.vendor?.businessName || item.vendor?.name || "—"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.vendor?.email}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-semibold">
                    ৳{item.price}
                  </TableCell>
                  <TableCell className="whitespace-normal break-words">
                    {item.location}
                  </TableCell>
                  <TableCell>{formatDate(item.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      <Select
                        value={item.status}
                        disabled={busyId === item._id}
                        onValueChange={(value) => {
                          if (value) handleStatusChange(item, value);
                        }}
                      >
                        <SelectTrigger className="h-9 w-24 rounded-lg capitalize">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {allStatuses.map((status) => (
                            <SelectItem
                              key={status}
                              value={status}
                              className="capitalize"
                            >
                              {status}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={deletingId === item._id}
                        onClick={() => setItemToDelete(item)}
                        aria-label={`Delete ${item.itemName}`}
                        title="Delete item"
                        className="px-2 text-destructive hover:text-destructive"
                      >
                        {deletingId === item._id ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="size-3.5" />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AlertDialog
        open={itemToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setItemToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this item?</AlertDialogTitle>
            <AlertDialogDescription>
              {itemToDelete?.itemName} will be permanently deleted. This
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (itemToDelete) handleDelete(itemToDelete);
              }}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {itemToDelete && deletingId === itemToDelete._id
                ? "Deleting…"
                : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
