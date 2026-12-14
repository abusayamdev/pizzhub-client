import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getMyMenuItems } from "@/lib/api/menu";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MenuItemForm } from "../../../_components/menu-item-form";

async function EditMenuItemContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let item = undefined;
  try {
    const items = await getMyMenuItems();
    item = items.find((i) => i._id === id);
  } catch (error) {
    const digest = (error as { digest?: string })?.digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
    return (
      <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
        Could not load this item. Please try again.
      </p>
    );
  }

  if (!item) notFound();

  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="font-heading text-2xl font-bold sm:text-3xl">
        Edit Menu Item
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Changes save right away. The item keeps its current approval status.
      </p>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="font-heading">{item.itemName}</CardTitle>
          <CardDescription>Update the fields below.</CardDescription>
        </CardHeader>
        <CardContent>
          <MenuItemForm
            key={item._id}
            mode="edit"
            itemId={item._id}
            initial={item}
          />
        </CardContent>
      </Card>
    </div>
  );
}

export default function EditMenuItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading this item…
        </p>
      }
    >
      <EditMenuItemContent params={params} />
    </Suspense>
  );
}
