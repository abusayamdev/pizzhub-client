import type { VendorSummary } from "@/lib/types/menu";

export type Transaction = {
  _id: string;
  vendorId: string;
  plan: string;
  amount: number;
  currency: string;
  stripeSessionId: string;
  stripeSubscriptionId?: string | null;
  status: string;
  createdAt?: string;
  vendor?: VendorSummary | null;
};
