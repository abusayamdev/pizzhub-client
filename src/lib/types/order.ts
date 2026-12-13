export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";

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
};

export type CreateOrderData = {
  itemId: string;
  deliveryDate: string;
  deliveryAddress: string;
  message?: string;
};
