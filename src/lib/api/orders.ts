"use server";
import { authFetch, protectedMutation } from "@/lib/core/server";
import type { CreateOrderData, Order, OrderStatus } from "@/lib/types/order";

// On Vercel always use the deployed API. A stale localhost value in
// the project env vars would otherwise make every fetch fail there.
const BASE_URL =
  process.env.VERCEL === "1"
    ? "https://pizzahub-server-main.vercel.app"
    : process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export const createOrder = async (data: CreateOrderData) => {
  const res = await protectedMutation(`${BASE_URL}/orders`, "POST", data);
  return res.json();
};

// The server scopes this to the signed-in user's own orders.
export const getOrders = async (query = ""): Promise<Order[]> => {
  const res = await authFetch(`${BASE_URL}/orders?${query}`);
  return res.json();
};

export const setOrderStatus = async (id: string, status: OrderStatus) => {
  const res = await protectedMutation(
    `${BASE_URL}/orders/${id}/status`,
    "PATCH",
    { status }
  );
  return res.json();
};
