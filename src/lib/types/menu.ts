export type MenuItemStatus = "pending" | "approved" | "rejected" | "inactive";

export type MenuCategory =
  | "Classic Pizzas"
  | "Vegetarian Pizzas"
  | "Meat Lovers"
  | "Specialty / Gourmet Pizzas"
  | "Sides & Appetizers"
  | "Beverages & Desserts";

export const MENU_CATEGORIES: MenuCategory[] = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
];

export type VendorSummary = {
  name?: string;
  email?: string;
  image?: string | null;
  businessName?: string | null;
  subscriptionPlan?: string;
  subscriptionExpiresAt?: string | null;
};

export type MenuReview = {
  _id: string;
  customerId: string;
  name?: string;
  image?: string | null;
  rating: number;
  comment?: string;
  photos?: string[];
  createdAt?: string;
  updatedAt?: string;
};

export type MenuItem = {
  _id: string;
  vendorId: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: MenuItemStatus;
  ratingAvg?: number;
  ratingCount?: number;
  reviews?: MenuReview[];
  createdAt?: string;
  vendor?: VendorSummary | null;
};

export type ReviewFormData = {
  rating: number;
  comment?: string;
  photos?: string[];
};

export type MenuItemFormData = {
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
};
