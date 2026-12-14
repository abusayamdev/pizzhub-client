import { CreditCard } from "lucide-react";
import { formatDate } from "@/lib/formatters";
import type { Transaction } from "@/lib/types/payment";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/shared/empty-state";

// Read-only on purpose: payment records come from Stripe webhooks
// and must never be edited from the panel.
export function TransactionsTable({
  transactions,
}: {
  transactions: Transaction[];
}) {
  if (transactions.length === 0) {
    return (
      <EmptyState
        Icon={CreditCard}
        title="No transactions yet"
        description="Premium purchases by vendors will appear here once payments start coming through Stripe."
      />
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border">
      <Table className="min-w-[680px] [&_td]:px-3 [&_th]:px-3">
        <TableHeader>
          <TableRow>
            <TableHead>Vendor</TableHead>
            <TableHead>Plan</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Stripe Session</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((txn) => (
            <TableRow key={txn._id}>
              <TableCell>
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {txn.vendor?.businessName || txn.vendor?.name || "—"}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {txn.vendor?.email ||
                      `Vendor ${txn.vendorId.slice(0, 8)}…`}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="secondary" className="capitalize">
                  {txn.plan}
                </Badge>
              </TableCell>
              <TableCell className="whitespace-nowrap font-semibold">
                {(txn.currency || "usd").toUpperCase()}{" "}
                {Number(txn.amount || 0).toFixed(2)}
              </TableCell>
              <TableCell>
                <Badge
                  className={cn(
                    "capitalize",
                    txn.status === "paid"
                      ? "bg-green-600 text-white hover:bg-green-600"
                      : "bg-stone-500 text-white hover:bg-stone-500"
                  )}
                >
                  {txn.status}
                </Badge>
              </TableCell>
              <TableCell className="whitespace-nowrap">
                {formatDate(txn.createdAt)}
              </TableCell>
              <TableCell>
                <span
                  title={txn.stripeSessionId}
                  className="block max-w-[180px] truncate font-mono text-xs text-muted-foreground"
                >
                  {txn.stripeSessionId}
                </span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
