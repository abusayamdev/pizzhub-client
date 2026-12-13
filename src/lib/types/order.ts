export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";

export type OrderItemSummary = {
  itemName?: string;
  images?: string[];
  price?: number;
  category?: string;
};

export type OrderUserSummary = {
  name?: string;
  email?: string;
  image?: string | null;
  businessName?: string | null;
};

export type Order = {
  _id: string;
  itemId: string;
  vendorId: string;
  customerId: string;
  deliveryDate: string;
  deliveryAddress: string;
  message?: string;
  status: OrderStatus;
  createdAt?: string;
  // Added by the server on list responses.
  item?: OrderItemSummary | null;
  vendor?: OrderUserSummary | null;
  customer?: OrderUserSummary | null;
};

export type CreateOrderData = {
  itemId: string;
  deliveryDate: string;
  deliveryAddress: string;
  message?: string;
};
