// "admin" exists in the database but is never offered at public signup —
// see the role enum in lib/auth.ts. It is assigned directly in MongoDB.
export type UserRole = "vendor" | "customer" | "admin"

// Roles a visitor may choose on the Sign Up form.
export type PublicRole = "vendor" | "customer"

export type SubscriptionPlan = "free" | "premium"

// Payload sent when a logged-in user updates their own profile.
export type ProfileUpdateData = {
  name?: string;
  image?: string;
  businessName?: string;
};

// Shape the profile-settings form needs from the signed-in user.
export type ProfileFormUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  businessName?: string | null;
  role?: string | null;
};

// Shape the dashboard sidebar needs from the signed-in user.
export type DashboardUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
};

// Shape of a user row returned by GET /users (admin panel).
export type ManagedUser = {
  _id: string;
  name?: string;
  email?: string;
  image?: string | null;
  role?: string;
  businessName?: string;
  subscriptionPlan?: string;
  subscriptionExpiresAt?: string;
  isBlocked?: boolean;
  premium?: boolean;
  createdAt?: string;
};
