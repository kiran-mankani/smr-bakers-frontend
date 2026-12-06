import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "./client";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 10 * 60_000,
      // Don't hammer the API on 4xx — those won't fix themselves
      retry: (count, error) => {
        const status = error instanceof ApiError ? error.status : 0;
        if (status >= 400 && status < 500) return false;
        return count < 2;
      },
      refetchOnWindowFocus: false,
    },
    mutations: { retry: false },
  },
});

/* Central query keys — invalidate by prefix, e.g. ["orders"] */
export const queryKeys = {
  config: ["config"] as const,
  me: ["me"] as const,
  categories: {
    all: ["categories"] as const,
    tree: ["categories", "tree"] as const,
    list: (params: object) => ["categories", "list", params] as const,
  },
  products: {
    all: ["products"] as const,
    list: (params: object) => ["products", "list", params] as const,
    detail: (id: string) => ["products", "detail", id] as const,
    related: (id: string) => ["products", "related", id] as const,
    reviews: (id: string) => ["products", "reviews", id] as const,
    brands: ["products", "brands"] as const,
  },
  cart: ["cart"] as const,
  checkoutSummary: ["checkout-summary"] as const,
  wishlist: ["wishlist"] as const,
  addresses: ["addresses"] as const,
  orders: {
    all: ["orders"] as const,
    list: (params: object) => ["orders", "list", params] as const,
    detail: (id: string) => ["orders", "detail", id] as const,
  },
  notifications: ["notifications"] as const,
  admin: {
    all: ["admin"] as const,
    dashboard: ["admin", "dashboard"] as const,
    sales: (params: object) => ["admin", "sales", params] as const,
    orders: (params: object) => ["admin", "orders", params] as const,
    order: (id: string) => ["admin", "order", id] as const,
    users: (params: object) => ["admin", "users", params] as const,
    user: (id: string) => ["admin", "user", id] as const,
    coupons: (params: object) => ["admin", "coupons", params] as const,
    coupon: (id: string) => ["admin", "coupon", id] as const,
    lowStock: ["admin", "low-stock"] as const,
    inventoryLogs: (params: object) => ["admin", "inventory-logs", params] as const,
    reviews: (params: object) => ["admin", "reviews", params] as const,
  },
};
