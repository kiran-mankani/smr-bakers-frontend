import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";
import { queryClient, queryKeys } from "@/api/queryClient";
import { getErrorMessage } from "@/api/client";
import { toast } from "@/components/ui/Toast";
import { catalogApi } from "@/features/catalog/api";
import type { CategoryInput, CouponInput, ProductInput } from "@/types/api";
import { adminApi, type AdminOrderQuery } from "./api";

const nextPage = (last: { pagination: { page: number; pages: number } }) =>
  last.pagination.page < last.pagination.pages ? last.pagination.page + 1 : undefined;

const invalidate = (...keys: readonly (readonly unknown[])[]) =>
  Promise.all(keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })));

const onError = (err: unknown) => toast.error(getErrorMessage(err));

/* ============================ Dashboard ============================ */

export const useDashboard = () => useQuery({ queryKey: queryKeys.admin.dashboard, queryFn: adminApi.dashboard, staleTime: 30_000 });

export const useSalesReport = (params: { from?: string; to?: string; groupBy?: "day" | "month" }) =>
  useQuery({ queryKey: queryKeys.admin.sales(params), queryFn: () => adminApi.salesReport(params) });

/* ============================ Orders ============================ */

export const useAdminOrders = (params: Omit<AdminOrderQuery, "page">) =>
  useInfiniteQuery({
    queryKey: queryKeys.admin.orders(params),
    queryFn: ({ pageParam }) => adminApi.orders({ ...params, page: pageParam, limit: 20 }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    refetchInterval: 60_000,
  });

export const useAdminOrder = (id?: string) =>
  useQuery({ queryKey: queryKeys.admin.order(id ?? ""), queryFn: () => adminApi.order(id!), enabled: !!id });

/* Any order change affects the order, lists and the dashboard */
const refreshOrder = (id: string) => invalidate(queryKeys.admin.order(id), ["admin", "orders"], queryKeys.admin.dashboard);

export const useUpdateOrderStatus = (id: string) =>
  useMutation({
    mutationFn: (body: Parameters<typeof adminApi.updateStatus>[1]) => adminApi.updateStatus(id, body),
    onSuccess: () => {
      toast.success("Order updated");
      refreshOrder(id);
    },
    onError,
  });

export const useUpdatePaymentStatus = (id: string) =>
  useMutation({
    mutationFn: (body: Parameters<typeof adminApi.updatePayment>[1]) => adminApi.updatePayment(id, body),
    onSuccess: () => {
      toast.success("Payment updated");
      refreshOrder(id);
    },
    onError,
  });

export const useRecheckPayment = (id: string) =>
  useMutation({
    mutationFn: () => adminApi.recheckPayment(id),
    onSuccess: (r) => {
      toast.info(`Gateway says: ${r.status}`);
      refreshOrder(id);
    },
    onError,
  });

export const useSaveOrderNote = (id: string) =>
  useMutation({
    mutationFn: (note: string) => adminApi.saveNote(id, note),
    onSuccess: () => {
      toast.success("Note saved");
      refreshOrder(id);
    },
    onError,
  });

export const useDeleteOrder = () =>
  useMutation({
    mutationFn: (id: string) => adminApi.deleteOrder(id),
    onSuccess: () => {
      toast.success("Order deleted");
      invalidate(["admin", "orders"], queryKeys.admin.dashboard);
    },
    onError,
  });

/* ============================ Products & categories ============================ */

const refreshCatalog = () => invalidate(queryKeys.products.all, queryKeys.categories.all, queryKeys.admin.lowStock, queryKeys.admin.dashboard);

export const useSaveProduct = () =>
  useMutation({
    mutationFn: ({ id, body }: { id?: string; body: ProductInput }) =>
      id ? catalogApi.updateProduct(id, body) : catalogApi.createProduct(body),
    onSuccess: (_, { id }) => {
      toast.success(id ? "Product updated" : "Product created");
      refreshCatalog();
    },
    onError,
  });

export const useDeleteProduct = () =>
  useMutation({
    mutationFn: (id: string) => catalogApi.deleteProduct(id),
    onSuccess: (r) => {
      toast.success(r.message);
      refreshCatalog();
    },
    onError,
  });

export const useSaveCategory = () =>
  useMutation({
    mutationFn: ({ id, body }: { id?: string; body: CategoryInput }) =>
      id ? catalogApi.updateCategory(id, body) : catalogApi.createCategory(body),
    onSuccess: (_, { id }) => {
      toast.success(id ? "Category updated" : "Category created");
      refreshCatalog();
    },
    onError,
  });

export const useDeleteCategory = () =>
  useMutation({
    mutationFn: (id: string) => catalogApi.deleteCategory(id),
    onSuccess: () => {
      toast.success("Category deleted");
      refreshCatalog();
    },
    onError,
  });

export const useUploadImages = () => useMutation({ mutationFn: adminApi.uploadImages, onError });

/* ============================ Inventory ============================ */

export const useLowStock = () => useQuery({ queryKey: queryKeys.admin.lowStock, queryFn: adminApi.lowStock });

export const useInventoryLogs = (productId?: string) =>
  useInfiniteQuery({
    queryKey: queryKeys.admin.inventoryLogs({ productId }),
    queryFn: ({ pageParam }) => adminApi.inventoryLogs({ productId, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
  });

export const useAdjustStock = () =>
  useMutation({
    mutationFn: ({ productId, ...body }: { productId: string } & Parameters<typeof adminApi.adjustStock>[1]) =>
      adminApi.adjustStock(productId, body),
    onSuccess: (p) => {
      toast.success(`Stock updated — now ${p.stock}`);
      invalidate(["admin", "inventory-logs"]);
      refreshCatalog();
    },
    onError,
  });

/* ============================ Users ============================ */

export const useAdminUsers = (params: { search?: string; status?: string; role?: string }) =>
  useInfiniteQuery({
    queryKey: queryKeys.admin.users(params),
    queryFn: ({ pageParam }) => adminApi.users({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
  });

export const useAdminUser = (id?: string) =>
  useQuery({ queryKey: queryKeys.admin.user(id ?? ""), queryFn: () => adminApi.user(id!), enabled: !!id });

export const useBlockUser = (id: string) =>
  useMutation({
    mutationFn: ({ blocked, reason }: { blocked: boolean; reason?: string }) => adminApi.blockUser(id, blocked, reason),
    onSuccess: (_, { blocked }) => {
      toast.success(blocked ? "Customer blocked" : "Customer unblocked");
      invalidate(queryKeys.admin.user(id), ["admin", "users"]);
    },
    onError,
  });

/* ============================ Coupons ============================ */

export const useCoupons = (params: { search?: string; active?: string }) =>
  useInfiniteQuery({
    queryKey: queryKeys.admin.coupons(params),
    queryFn: ({ pageParam }) => adminApi.coupons({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
  });

export const useCoupon = (id?: string) =>
  useQuery({ queryKey: queryKeys.admin.coupon(id ?? ""), queryFn: () => adminApi.coupon(id!), enabled: !!id });

export const useSaveCoupon = () =>
  useMutation({
    mutationFn: ({ id, body }: { id?: string; body: CouponInput }) =>
      id ? adminApi.updateCoupon(id, body) : adminApi.createCoupon(body),
    onSuccess: (_, { id }) => {
      toast.success(id ? "Coupon updated" : "Coupon created");
      invalidate(["admin", "coupons"], ["admin", "coupon"]);
    },
    onError,
  });

export const useDeleteCoupon = () =>
  useMutation({
    mutationFn: (id: string) => adminApi.deleteCoupon(id),
    onSuccess: (r) => {
      toast.success(r.message);
      invalidate(["admin", "coupons"]);
    },
    onError,
  });

/* ============================ Reviews ============================ */

export const useAdminReviews = (params: { visible?: string; rating?: number }) =>
  useInfiniteQuery({
    queryKey: queryKeys.admin.reviews(params),
    queryFn: ({ pageParam }) => adminApi.reviews({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
  });

export const useSetReviewVisibility = () =>
  useMutation({
    mutationFn: ({ id, isVisible }: { id: string; isVisible: boolean }) => adminApi.setReviewVisibility(id, isVisible),
    onSuccess: (_, { isVisible }) => {
      toast.success(isVisible ? "Review is visible" : "Review hidden");
      invalidate(["admin", "reviews"], queryKeys.products.all);
    },
    onError,
  });

/* ============================ Broadcast ============================ */

export const useBroadcast = () => useMutation({ mutationFn: adminApi.broadcast, onError });
