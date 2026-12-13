"use server";
import { protectedMutation } from "@/lib/core/server";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export type ProfileUpdateData = {
  name?: string;
  image?: string;
  businessName?: string;
};

export const updateUserProfile = async (data: ProfileUpdateData) => {
  const res = await protectedMutation(
    `${BASE_URL}/users/profile`,
    "PATCH",
    data
  );
  return res.json();
};
