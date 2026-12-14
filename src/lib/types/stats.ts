import type { MenuItemStatus } from "@/lib/types/menu";
import type { OrderStatus } from "@/lib/types/order";
import type { SubscriptionPlan } from "@/lib/types/user";

export type CustomerStats = {
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
  cancelled: number;
  ordersByStatus: Record<OrderStatus, number>;
};

export type VendorStats = {
  totalMenuItems: number;
  activeMenuItems: number;
  pendingOrders: number;
  acceptedOrders: number;
  rejectedOrders: number;
  totalOrders: number;
  subscriptionPlan: SubscriptionPlan;
  subscriptionExpiresAt?: string | null;
  itemsByStatus: Record<MenuItemStatus, number>;
  ordersByStatus: Record<OrderStatus, number>;
};

export type AdminStats = {
  totalUsers: number;
  totalVendors: number;
  totalCustomers: number;
  totalAdmins: number;
  totalMenuItems: number;
  pendingMenuItems: number;
  totalTransactions: number;
  premiumSubscribers: number;
  itemsByStatus: Record<MenuItemStatus, number>;
};

// One slice/bar of a status chart: a label, its count and its colour.
export type ChartDatum = {
  name: string;
  value: number;
  color: string;
};

// Chart colours keyed by status / role name.
export const chartColors: Record<string, string> = {
  pending: "#f59e0b",
  approved: "#16a34a",
  accepted: "#16a34a",
  rejected: "#dc2626",
  inactive: "#78716c",
  cancelled: "#78716c",
  vendors: "#f59e0b",
  customers: "#dc2626",
  admins: "#7c3aed",
};
