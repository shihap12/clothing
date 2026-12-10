export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderSummary {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: 'cod' | 'online';
  paymentStatus: 'unpaid' | 'paid' | 'refunded';
  subtotal: number;
  shippingFee: number;
  total: number;
  currency: string;
  customerName: string;
  customerPhone: string;
  city: string;
  address: string;
  notes: string | null;
  createdAt: string;
}

export interface OrderItem {
  id: number;
  variantId: number | null;
  productId: number | null;
  productName: string;
  color: string;
  size: string;
  unitPrice: number;
  qty: number;
  lineTotal: number;
}

export interface OrderDetail extends OrderSummary {
  items: OrderItem[];
  history: { id: number; status: string; note: string | null; created_at: string; changed_by_name: string | null }[];
}

export interface CheckoutInput {
  items: { variantId: number; qty: number }[];
  customer_name: string;
  customer_phone: string;
  city: string;
  address: string;
  notes?: string;
  payment_method: 'cod' | 'online';
}

export const ORDER_STATUS_AR: Record<OrderStatus, string> = {
  pending: 'قيد الانتظار',
  confirmed: 'مؤكد',
  shipped: 'تم الشحن',
  delivered: 'تم التسليم',
  cancelled: 'ملغي',
};
