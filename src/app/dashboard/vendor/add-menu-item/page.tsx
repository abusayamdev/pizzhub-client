import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MenuItemForm } from "../_components/menu-item-form";

export default function AddMenuItemPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="font-heading text-3xl font-bold">Add Menu Item</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        New items stay pending until an admin approves them.
      </p>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="font-heading">Item details</CardTitle>
          <CardDescription>
            Add a clear name, price and at least one photo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MenuItemForm mode="create" />
        </CardContent>
      </Card>
    </div>
  );
}
