"use server";
import { authFetch, getSession, protectedMutation } from "@/lib/core/server";
import type { MenuItem } from "@/lib/types/menu";

// On Vercel always use the deployed API. A stale localhost value in
// the project env vars would otherwise make every fetch fail there.
const BASE_URL =
  process.env.VERCEL === "1"
    ? "https://pizzahub-server-main.vercel.app"
    : process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

// Returns the signed-in customer's favorite item ids. Returns an empty
// list for guests and non-customer roles so public pages stay safe.
export const getFavoriteIds = async (): Promise<string[]> => {
  try {
    const session = await getSession();
    const role = session?.user?.role as string | undefined;
    if (!session || role !== "customer" || session.user?.isBlocked) {
      return [];
    }

    const res = await authFetch(`${BASE_URL}/favorites/ids`);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data)
      ? data.filter((id): id is string => typeof id === "string")
      : [];
  } catch (error) {
    const digest = (error as { digest?: string })?.digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
    return [];
  }
};

// The signed-in customer's approved favorites, newest first.
export const getFavoriteItems = async (): Promise<MenuItem[]> => {
  const res = await authFetch(`${BASE_URL}/favorites`);
  return res.json();
};

// Adds or removes one item from the signed-in customer's favorites.
export const toggleFavorite = async (itemId: string) => {
  const res = await protectedMutation(
    `${BASE_URL}/favorites/${itemId}`,
    "POST"
  );
  return res.json();
};
