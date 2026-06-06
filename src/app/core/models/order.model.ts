export type OrderStatus = 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';

export const OrderStatusMap: Record<OrderStatus, number> = {
  Pending: 0,
  Confirmed: 1,
  Shipped: 2,
  Delivered: 3,
  Cancelled: 4,
};

export interface Order {
  id: number;
  status: OrderStatus;
  totalAmount: number;
  username: string;
  createdAt: string;
  items: OrderItem[];
}

export interface OrderItem {
  bookId: number;
  bookTitle: string;
  authorName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CreateOrderRequest {
  items: OrderItemRequest[];
}

export interface OrderItemRequest {
  bookId: number;
  quantity: number;
}

export interface UpdateOrderStatusRequest {
  status: number;
}