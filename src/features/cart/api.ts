import { api } from "@/api/client";
import type { Cart, Product } from "@/types/api";

export const cartApi = {
  get: () => api.get<Cart>("/cart"),
  add: (productId: string, quantity = 1) => api.post<Cart>("/cart", { productId, quantity }),
  update: (productId: string, quantity: number) => api.put<Cart>(`/cart/items/${productId}`, { quantity }),
  remove: (productId: string) => api.delete<Cart>(`/cart/items/${productId}`),
  clear: () => api.delete<Cart>("/cart"),
  applyCoupon: (code: string) => api.post<Cart>("/cart/coupon", { code }),
  removeCoupon: () => api.delete<Cart>("/cart/coupon"),
};

export const wishlistApi = {
  get: () => api.get<{ items: Product[]; count: number }>("/wishlist"),
  add: (productId: string) => api.post<{ items: Product[]; count: number }>(`/wishlist/${productId}`),
  remove: (productId: string) => api.delete<{ items: Product[]; count: number }>(`/wishlist/${productId}`),
};
