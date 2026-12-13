import { getOrders } from "@/lib/api/orders";
import type { Order } from "@/lib/types/order";
import { CustomerOrdersList } from "./_components/customer-orders-list";

export default async function VendorOrdersPage() {
  let orders: Order[] = [];
  let loadError = "";

  try {
    const result = await getOrders();
    if (Array.isArray(result)) {
      orders = result;
    } else {
      loadError = "Could not load orders. Please try again.";
    }
  } catch (error) {
    const digest = (error as { digest?: string })?.digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
    loadError = "Could not load orders. Please try again.";
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold sm:text-3xl">
        Customer Orders
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Accept or reject new orders. Once handled, an order can&apos;t be
        changed again.
      </p>

      {loadError ? (
        <p className="mt-6 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {loadError}
        </p>
      ) : (
        <div className="mt-6">
          <CustomerOrdersList orders={orders} />
        </div>
      )}
    </div>
  );
}
