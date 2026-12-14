import { Suspense } from "react";
import { getTransactions } from "@/lib/api/payments";
import type { Transaction } from "@/lib/types/payment";
import { TransactionsTable } from "./_components/transactions-table";

// The session/transactions load per request, so they run inside
// this boundary — the shell can paint instantly instead of waiting.
export default function AdminTransactionsPage() {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading your dashboard…
        </p>
      }
    >
      <AdminTransactionsContent />
    </Suspense>
  );
}

async function AdminTransactionsContent() {
  let transactions: Transaction[] = [];
  let loadError = "";

  try {
    const result = await getTransactions();
    if (Array.isArray(result)) {
      transactions = result;
    } else {
      loadError = "Could not load transactions. Please try again.";
    }
  } catch (error) {
    const digest = (error as { digest?: string })?.digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
    loadError = "Could not load transactions. Please try again.";
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold sm:text-3xl">
        Transactions
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Premium subscription payments recorded from Stripe. These entries
        are read-only.
      </p>

      {loadError ? (
        <p className="mt-6 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {loadError}
        </p>
      ) : (
        <div className="mt-6">
          <TransactionsTable transactions={transactions} />
        </div>
      )}
    </div>
  );
}
