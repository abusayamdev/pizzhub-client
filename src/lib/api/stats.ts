"use server";
import { authFetch } from "@/lib/core/server";
import type {
  AdminStats,
  CustomerStats,
  VendorStats,
} from "@/lib/types/stats";

// On Vercel always use the deployed API. A stale localhost value in
// the project env vars would otherwise make every fetch fail there.
const BASE_URL =
  process.env.VERCEL === "1"
    ? "https://pizzahub-server-main.vercel.app"
    : process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export const getCustomerStats = async (): Promise<CustomerStats> => {
  const res = await authFetch(`${BASE_URL}/dashboard/customer-stats`);
  return res.json();
};

export const getVendorStats = async (): Promise<VendorStats> => {
  const res = await authFetch(`${BASE_URL}/dashboard/vendor-stats`);
  return res.json();
};

export const getAdminStats = async (): Promise<AdminStats> => {
  const res = await authFetch(`${BASE_URL}/dashboard/admin-stats`);
  return res.json();
};
