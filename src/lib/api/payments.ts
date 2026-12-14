"use server";
import { authFetch } from "@/lib/core/server";
import type { Transaction } from "@/lib/types/payment";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://pizzahub-server-main.vercel.app";

// Checkout sessions are created by the /api/checkout_sessions route
// handler; this module only reads the transaction history back.
export const getTransactions = async (): Promise<Transaction[]> => {
  const res = await authFetch(`${BASE_URL}/transactions`);
  return res.json();
};
