"use server";
import { authFetch, getToken } from "@/lib/core/server";
import type { Transaction } from "@/lib/types/payment";

// On Vercel always use the deployed API. A stale localhost value in
// the project env vars would otherwise make every fetch fail there.
const BASE_URL =
  process.env.VERCEL === "1"
    ? "https://pizzahub-server-main.vercel.app"
    : process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

// Checkout sessions are created by the /api/checkout_sessions route
// handler; this module only reads the transaction history back.
// Asks the server to verify a finished session with Stripe and
// activate Premium. Used as a safety net on the success page when
// a webhook is delayed; the server dedupes by session id.
export const verifyCheckoutSession = async (sessionId: string) => {
  try {
    const token = await getToken();
    const res = await fetch(`${BASE_URL}/payments/checkout-verify`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ sessionId }),
    });
    return res.json();
  } catch {
    return null;
  }
};

// The signed-in vendor's own payment history (subscription page).
export const getMyTransactions = async (): Promise<Transaction[]> => {
  const res = await authFetch(`${BASE_URL}/payments/my-transactions`);
  return res.json();
};

export const getTransactions = async (): Promise<Transaction[]> => {
  const res = await authFetch(`${BASE_URL}/transactions`);
  return res.json();
};
