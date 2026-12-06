import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";
import { create } from "zustand";
import { queryClient, queryKeys } from "@/api/queryClient";
import { useIsAuthenticated } from "@/store/authStore";
import type { OrderStatus, PaymentRequest, PlaceOrderInput } from "@/types/api";
import { ordersApi, paymentsApi } from "./api";

export const useCheckoutSummary = () =>
  useQuery({ queryKey: queryKeys.checkoutSummary, queryFn: ordersApi.checkoutSummary, staleTime: 0 });

export const useMyOrders = (status: OrderStatus | "") => {
  const isAuthed = useIsAuthenticated();
  return useInfiniteQuery({
    queryKey: queryKeys.orders.list({ status }),
    queryFn: ({ pageParam }) => ordersApi.list({ status, page: pageParam, limit: 10 }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.pagination.page < last.pagination.pages ? last.pagination.page + 1 : undefined),
    enabled: isAuthed,
  });
};

export const useOrder = (id?: string) =>
  useQuery({ queryKey: queryKeys.orders.detail(id ?? ""), queryFn: () => ordersApi.get(id!), enabled: !!id });

const refreshOrders = () => queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });

export const usePlaceOrder = () =>
  useMutation({
    mutationFn: (body: PlaceOrderInput) => ordersApi.place(body),
    onSuccess: () => {
      // The backend empties the cart (and its coupon) once the order is saved.
      // Reset, not just invalidate, so the old cart is never shown while refetching.
      queryClient.resetQueries({ queryKey: queryKeys.cart });
      queryClient.removeQueries({ queryKey: queryKeys.checkoutSummary });
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      refreshOrders();
    },
  });

export const useCancelOrder = (id: string) =>
  useMutation({
    mutationFn: (reason?: string) => ordersApi.cancel(id, reason),
    onSuccess: (order) => {
      queryClient.setQueryData(queryKeys.orders.detail(id), order);
      refreshOrders();
    },
  });

export const useReorder = () =>
  useMutation({
    mutationFn: (id: string) => ordersApi.reorder(id),
    onSuccess: ({ cart }) => queryClient.setQueryData(queryKeys.cart, cart),
  });

/* ============================ Payments ============================ */

/* Hands the gateway payload from checkout to the payment screen without
   stuffing a large object into route params. */
interface PendingPaymentState {
  request: PaymentRequest | null;
  set: (r: PaymentRequest | null) => void;
}
export const usePendingPayment = create<PendingPaymentState>((set) => ({
  request: null,
  set: (request) => set({ request }),
}));

export const useInitiatePayment = () => useMutation({ mutationFn: (orderId: string) => paymentsApi.initiate(orderId) });

export const fetchPaymentStatus = paymentsApi.status;
