import { apiClient } from './client';

export interface OrderPricing {
  subTotal: number;
  tax: number;
  serviceCharge: number;
  packagingFee: number;
  deliveryFee: number;
  discount: number;
  grandTotal: number;
}

export interface Order {
  _id: string;
  userId?: string;
  orderType: 'DELIVERY' | 'PICKUP' | 'DINE_IN';
  status: string;
  paymentStatus: string;
  items: {
    menuItemId: string;
    nameSnapshot: string;
    variantSnapshot?: { name: string };
    addOnsSnapshot?: { name: string }[];
    specialInstructions?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }[];
  pricing: OrderPricing;
  couponCode?: string;
  deliveryDetails?: { addressSnapshot?: Record<string, any>; instructions?: string };
  scheduledFor?: string;
  placedAt: string;
  timeline: { status: string; at: string; note?: string }[];
  createdAt: string;
}

export interface CreateOrderPayload {
  orderType: 'DELIVERY' | 'PICKUP' | 'DINE_IN';
  items: { menuItemId: string; variantName?: string; addOnNames?: string[]; specialInstructions?: string; quantity: number }[];
  couponCode?: string;
  deliveryAddressId?: string;
  deliveryInstructions?: string;
  deliveryPincode?: string;
  scheduledFor?: string;
  tableId?: string;
  reservationId?: string;
}

export const ordersApi = {
  create: (data: CreateOrderPayload) =>
    apiClient.post<{ data: Order }>('/orders', data).then((r) => r.data.data),
  list: (page = 1) =>
    apiClient.get<{ data: Order[]; pagination: unknown }>('/orders', { params: { page } }).then((r) => r.data),
  get: (id: string) =>
    apiClient.get<{ data: Order }>(`/orders/${id}`).then((r) => r.data.data),
  cancel: (id: string) =>
    apiClient.post<{ data: Order }>(`/orders/${id}/cancel`).then((r) => r.data.data),
  reorder: (id: string) =>
    apiClient.post<{ data: Order }>(`/orders/${id}/reorder`).then((r) => r.data.data),
};
