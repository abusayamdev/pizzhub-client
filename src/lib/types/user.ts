// "admin" exists in the database but is never offered at public signup —
// see the role enum in lib/auth.ts. It is assigned directly in MongoDB.
export type UserRole = "vendor" | "customer" | "admin"

// Roles a visitor may choose on the Sign Up form.
export type PublicRole = "vendor" | "customer"

export type SubscriptionPlan = "free" | "premium"
