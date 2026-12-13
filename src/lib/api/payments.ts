"use server";
import { authFetch, protectedMutation } from "@/lib/core/server";
import type { Transaction } from "@/lib/types/payment";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export const createCheckoutSession = async () => {
  const res = await protectedMutation(
    `${BASE_URL}/payments/create-checkout-session`,
    "POST",
    {}
  );
  return res.json();
};

export const getTransactions = async (): Promise<Transaction[]> => {
  const res = await authFetch(`${BASE_URL}/transactions`);
  return res.json();
};
