"use server";
import { authFetch, protectedMutation } from "@/lib/core/server";

// On Vercel always use the deployed API. A stale localhost value in
// the project env vars would otherwise make every fetch fail there.
const BASE_URL =
  process.env.VERCEL === "1"
    ? "https://pizzahub-server-main.vercel.app"
    : process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

import type { ProfileUpdateData } from "@/lib/types/user";

// Re-exported so existing imports from this file keep working;
// the type itself lives with the other user types.
export type { ProfileUpdateData } from "@/lib/types/user";

export const updateUserProfile = async (data: ProfileUpdateData) => {
  const res = await protectedMutation(
    `${BASE_URL}/users/profile`,
    "PATCH",
    data
  );
  return res.json();
};

export const getUsers = async (query = "") => {
  const res = await authFetch(`${BASE_URL}/users?${query}`);
  return res.json();
};

export const setUserRole = async (userId: string, role: string) => {
  const res = await protectedMutation(
    `${BASE_URL}/users/${userId}/role`,
    "PATCH",
    { role }
  );
  return res.json();
};

export const deleteUser = async (userId: string) => {
  const res = await protectedMutation(`${BASE_URL}/users/${userId}`, "DELETE");
  return res.json();
};

export const setUserBlocked = async (userId: string, isBlocked: boolean) => {
  const res = await protectedMutation(
    `${BASE_URL}/users/${userId}/block`,
    "PATCH",
    { isBlocked }
  );
  return res.json();
};
