"use server";
import { protectedMutation } from "@/lib/core/server";
import type { CreateOrderData } from "@/lib/types/order";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export const createOrder = async (data: CreateOrderData) => {
  const res = await protectedMutation(`${BASE_URL}/orders`, "POST", data);
  return res.json();
};
