import { api, cleanParams } from "@/api/client";
import { filePart } from "@/features/account/api";
import type {
  AdminOrder,
  AdminUser,
  Coupon,
  CouponInput,
  DashboardStats,
  InventoryLog,
  Order,
  OrderPayment,
  OrderStatus,
  ReceiptLink,
  Paginated,
  PaymentMethod,
  PaymentStatus,
  Product,
  Review,
  SalesReport,
} from "@/types/api";

export interface AdminOrderQuery {
  status?: OrderStatus | "";
  paymentStatus?: PaymentStatus | "";
  paymentMethod?: PaymentMethod | "";
  search?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export const adminApi = {
  dashboard: () => api.get<DashboardStats>("/admin/dashboard"),
  salesReport: (params: { from?: string; to?: string; groupBy?: "day" | "month" }) =>
    api.get<SalesReport>("/admin/reports/sales", { params: cleanParams(params) }),

  /* Orders */
  orders: (params: AdminOrderQuery) => api.get<Paginated<Order>>("/admin/orders", { params: cleanParams(params) }),
  order: (id: string) => api.get<AdminOrder>(`/admin/orders/${id}`),
  orderReceipt: (id: string) => api.get<ReceiptLink>(`/admin/orders/${id}/receipt`),
  updateStatus: (id: string, body: { status: OrderStatus; note?: string; cancelReason?: string }) =>
    api.put<Order>(`/admin/orders/${id}/status`, body),
  updatePayment: (id: string, body: { status: "paid" | "refund_pending" | "refunded"; transactionId?: string; note?: string }) =>
    api.put<Order>(`/admin/orders/${id}/payment`, body),
  recheckPayment: (id: string) =>
    api.post<{ status: string; payment: OrderPayment }>(`/admin/orders/${id}/payment/recheck`),
  saveNote: (id: string, adminNote: string) => api.put<Order>(`/admin/orders/${id}/note`, { adminNote }),
  deleteOrder: (id: string) => api.delete<{ message: string }>(`/admin/orders/${id}`),

  /* Users */
  users: (params: { search?: string; role?: string; status?: string; page?: number }) =>
    api.get<Paginated<AdminUser>>("/admin/users", { params: cleanParams(params) }),
  user: (id: string) => api.get<AdminUser>(`/admin/users/${id}`),
  blockUser: (id: string, blocked: boolean, reason?: string) =>
    api.patch<AdminUser>(`/admin/users/${id}/block`, { blocked, reason }),

  /* Inventory */
  lowStock: () => api.get<Paginated<Product>>("/admin/inventory/low-stock", { params: { limit: 100 } }),
  inventoryLogs: (params: { productId?: string; page?: number }) =>
    api.get<Paginated<InventoryLog>>("/admin/inventory/logs", { params: cleanParams(params) }),
  adjustStock: (productId: string, body: { change: number; reason: "restock" | "adjustment" | "damage"; note?: string }) =>
    api.patch<Product>(`/admin/inventory/${productId}/adjust`, body),

  /* Coupons */
  coupons: (params: { search?: string; active?: string; page?: number }) =>
    api.get<Paginated<Coupon>>("/admin/coupons", { params: cleanParams(params) }),
  coupon: (id: string) => api.get<Coupon>(`/admin/coupons/${id}`),
  createCoupon: (body: CouponInput) => api.post<Coupon>("/admin/coupons", body),
  updateCoupon: (id: string, body: CouponInput) => api.put<Coupon>(`/admin/coupons/${id}`, body),
  deleteCoupon: (id: string) => api.delete<{ message: string }>(`/admin/coupons/${id}`),

  /* Reviews */
  reviews: (params: { visible?: string; rating?: number; page?: number }) =>
    api.get<Paginated<Review>>("/admin/reviews", { params: cleanParams(params) }),
  setReviewVisibility: (id: string, isVisible: boolean) =>
    api.patch<Review>(`/admin/reviews/${id}/visibility`, { isVisible }),

  /* Notifications */
  broadcast: (body: { title: string; body: string; image?: string; link?: string; audience: "customers" | "all" }) =>
    api.post<{ message: string; recipients: number }>("/admin/notifications/broadcast", body),

  /* Uploads (Cloudinary) — returns hosted URLs */
  uploadImages: async (files: { uri: string; mimeType?: string | null }[]) => {
    const form = new FormData();
    for (const [i, f] of files.entries()) {
      form.append("images", await filePart(f.uri, `image-${i}.jpg`, f.mimeType));
    }
    return api.post<{ urls: string[] }>("/products/upload", form, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 60_000,
    });
  },
};
