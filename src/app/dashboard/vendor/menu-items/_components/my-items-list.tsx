"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Loader2,
  MapPin,
  Pencil,
  Pause,
  Play,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { deleteMenuItem, setMenuItemStatus } from "@/lib/api/menu";
import type { MenuItem } from "@/lib/types/menu";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const statusStyles: Record<MenuItem["status"], string> = {
  approved: "bg-green-600 text-white hover:bg-green-600",
  pending: "bg-amber-500 text-white hover:bg-amber-500",
  rejected: "bg-destructive text-white hover:bg-destructive",
  inactive: "bg-stone-500 text-white hover:bg-stone-500",
};

export function MyItemsList({ items }: { items: MenuItem[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [itemToDelete, setItemToDelete] = useState<MenuItem | null>(null);

  async function handleToggle(item: MenuItem) {
    const nextStatus = item.status === "approved" ? "inactive" : "approved";
    setBusyId(item._id);
    try {
      const result = await setMenuItemStatus(item._id, nextStatus);
      if (result?.acknowledged) {
        toast.success(
          nextStatus === "inactive"
            ? `${item.itemName} paused. Customers can't see it now.`
            : `${item.itemName} is live again.`
        );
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
      const result = await deleteMenuItem(item._id);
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

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center">
        <UtensilsCrossed className="size-10 text-muted-foreground" />
        <p className="font-medium">You haven&apos;t added any menu items yet.</p>
        <p className="text-sm text-muted-foreground">
          Add your first pizza and it will show up here for approval.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => {
          const canToggle =
            item.status === "approved" || item.status === "inactive";
          return (
            <Card key={item._id} className="overflow-hidden">
              <div className="relative h-44">
                {item.images?.[0] ? (
                  <Image
                    src={item.images[0]}
                    alt={item.itemName}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-muted">
                    <UtensilsCrossed className="size-10 text-muted-foreground" />
                  </div>
                )}
                <Badge
                  className={cn(
                    "absolute left-3 top-3 capitalize",
                    statusStyles[item.status]
                  )}
                >
                  {item.status}
                </Badge>
              </div>

              <CardContent className="pt-4">
                <h3 className="truncate font-heading text-lg font-semibold">
                  {item.itemName}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {item.category}
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="size-3.5" />
                  {item.location}
                </p>
                <p className="mt-3 text-lg font-bold text-primary">
                  ৳{item.price}
                </p>
              </CardContent>

              <CardFooter className="flex flex-wrap gap-2">
                <Link
                  href={`/dashboard/vendor/menu-items/${item._id}/edit`}
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                >
                  <Pencil className="size-3.5" />
                  Edit
                </Link>

                {canToggle && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={busyId === item._id}
                    onClick={() => handleToggle(item)}
                  >
                    {busyId === item._id ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : item.status === "approved" ? (
                      <Pause className="size-3.5" />
                    ) : (
                      <Play className="size-3.5" />
                    )}
                    {item.status === "approved" ? "Pause" : "Resume"}
                  </Button>
                )}

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={deletingId === item._id}
                  onClick={() => setItemToDelete(item)}
                  className="ml-auto text-destructive hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                  Delete
                </Button>
              </CardFooter>
            </Card>
          );
        })}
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
    </>
  );
}
