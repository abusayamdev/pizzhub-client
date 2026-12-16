"use server";
import { authFetch, protectedMutation } from "@/lib/core/server";
import type {
  MenuItem,
  MenuItemFormData,
  MenuItemStatus,
  ReviewFormData,
} from "@/lib/types/menu";

// On Vercel always use the deployed API. A stale localhost value in
// the project env vars would otherwise make every fetch fail there.
const BASE_URL =
  process.env.VERCEL === "1"
    ? "https://pizzahub-server-main.vercel.app"
    : process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

// public apis

export const getMenuItems = async (query = ""): Promise<MenuItem[]> => {
  const res = await fetch(`${BASE_URL}/menu-items?${query}`);
  return res.json();
};

export const getFeaturedMenuItems = async (): Promise<MenuItem[]> => {
  const res = await fetch(`${BASE_URL}/menu-items/featured`);
  return res.json();
};

export const getMenuItemById = async (id: string): Promise<MenuItem> => {
  const res = await fetch(`${BASE_URL}/menu-items/${id}`);
  return res.json();
};

// customer apis

export const submitMenuItemReview = async (
  itemId: string,
  data: ReviewFormData
) => {
  const res = await protectedMutation(
    `${BASE_URL}/menu-items/${itemId}/reviews`,
    "POST",
    data
  );
  return res.json();
};

// vendor apis

export const createMenuItem = async (data: MenuItemFormData) => {
  const res = await protectedMutation(`${BASE_URL}/menu-items`, "POST", data);
  return res.json();
};

export const getMyMenuItems = async (): Promise<MenuItem[]> => {
  const res = await authFetch(`${BASE_URL}/menu-items/my-items`);
  return res.json();
};

export const updateMenuItem = async (
  id: string,
  data: Partial<MenuItemFormData>
) => {
  const res = await protectedMutation(
    `${BASE_URL}/menu-items/${id}`,
    "PATCH",
    data
  );
  return res.json();
};

export const setMenuItemStatus = async (id: string, status: MenuItemStatus) => {
  const res = await protectedMutation(
    `${BASE_URL}/menu-items/${id}/status`,
    "PATCH",
    { status }
  );
  return res.json();
};

export const deleteMenuItem = async (id: string) => {
  const res = await protectedMutation(`${BASE_URL}/menu-items/${id}`, "DELETE");
  return res.json();
};

// admin apis

export const getAdminMenuItems = async (query = ""): Promise<MenuItem[]> => {
  const res = await authFetch(`${BASE_URL}/admin/menu-items?${query}`);
  return res.json();
};

export const setAdminMenuItemStatus = async (
  id: string,
  status: MenuItemStatus
) => {
  const res = await protectedMutation(
    `${BASE_URL}/admin/menu-items/${id}/status`,
    "PATCH",
    { status }
  );
  return res.json();
};

export const deleteAdminMenuItem = async (id: string) => {
  const res = await protectedMutation(
    `${BASE_URL}/admin/menu-items/${id}`,
    "DELETE"
  );
  return res.json();
};
