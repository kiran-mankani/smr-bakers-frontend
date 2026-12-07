import { api, cleanParams } from "@/api/client";
import type {
  Cart,
  CheckoutSummary,
  Order,
  OrderStatus,
  Paginated,
  PaymentRequest,
  PaymentStatusResult,
  PlaceOrderInput,
  PlaceOrderResult,
  ReceiptLink,
} from "@/types/api";

export const ordersApi = {
  checkoutSummary: () => api.get<CheckoutSummary>("/orders/checkout-summary"),
  place: (body: PlaceOrderInput) => api.post<PlaceOrderResult>("/orders", body),
  list: (params: { status?: OrderStatus | ""; page?: number; limit?: number }) =>
    api.get<Paginated<Order>>("/orders", { params: cleanParams(params) }),
  get: (id: string) => api.get<Order>(`/orders/${id}`),
  receipt: (id: string) => api.get<ReceiptLink>(`/orders/${id}/receipt`),
  cancel: (id: string, reason?: string) => api.patch<Order>(`/orders/${id}/cancel`, { reason }),
  reorder: (id: string) =>
    api.post<{ cart: Cart; skipped: { productId: string; name: string; reason: string }[] }>(`/orders/${id}/reorder`),
};

export const paymentsApi = {
  initiate: (orderId: string) => api.post<PaymentRequest>(`/payments/${orderId}/initiate`),
  status: (orderId: string) => api.get<PaymentStatusResult>(`/payments/${orderId}/status`),
};
