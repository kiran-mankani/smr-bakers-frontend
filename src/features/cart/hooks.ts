import { useMemo } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { queryClient, queryKeys } from "@/api/queryClient";
import { getErrorMessage } from "@/api/client";
import { useIsAuthenticated } from "@/store/authStore";
import { toast } from "@/components/ui/Toast";
import type { Cart } from "@/types/api";
import { cartApi, wishlistApi } from "./api";

/* Every cart endpoint returns the full, re-priced cart → write it straight into the cache */
const setCart = (cart: Cart) => {
  queryClient.setQueryData(queryKeys.cart, cart);
  queryClient.invalidateQueries({ queryKey: queryKeys.checkoutSummary });
};

const onError = (err: unknown) => toast.error(getErrorMessage(err));

export const useCart = () => {
  const isAuthed = useIsAuthenticated();
  return useQuery({ queryKey: queryKeys.cart, queryFn: cartApi.get, enabled: isAuthed, staleTime: 15_000 });
};

/* productId → quantity, for showing steppers on product cards */
export const useCartQuantities = () => {
  const { data } = useCart();
  return useMemo(() => new Map((data?.items ?? []).map((i) => [String(i.productId), i.quantity])), [data]);
};

export const useCartCount = () => useCart().data?.count ?? 0;

/* Guests are sent to login instead of hitting a 401 */
const useRequireAuth = () => {
  const isAuthed = useIsAuthenticated();
  return () => {
    if (isAuthed) return true;
    toast.info("Please sign in to continue");
    router.push("/login");
    return false;
  };
};

export const useAddToCart = () => {
  const requireAuth = useRequireAuth();
  const m = useMutation({
    mutationFn: ({ productId, quantity = 1 }: { productId: string; quantity?: number }) => cartApi.add(productId, quantity),
    onSuccess: (cart) => {
      setCart(cart);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      toast.success("Added to cart");
    },
    onError,
  });
  return { ...m, add: (productId: string, quantity = 1) => requireAuth() && m.mutate({ productId, quantity }) };
};

export const useUpdateCartItem = () =>
  useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) => cartApi.update(productId, quantity),
    onSuccess: setCart,
    onError,
  });

export const useRemoveCartItem = () =>
  useMutation({ mutationFn: (productId: string) => cartApi.remove(productId), onSuccess: setCart, onError });

export const useClearCart = () => useMutation({ mutationFn: cartApi.clear, onSuccess: setCart, onError });

/* One tap to make the cart checkout-ready: remove items that can't be bought
   at all, and lower quantities to what's in stock / allowed per order. */
export const useFixCartIssues = () =>
  useMutation({
    mutationFn: async (cart: Cart) => {
      let latest = cart;
      for (const issue of cart.issues) {
        const line = cart.items.find((l) => String(l.productId) === String(issue.productId));
        const maxQty = line ? Math.min(line.stock, line.maxOrderQuantity) : 0;
        latest =
          maxQty > 0 && (issue.code === "INSUFFICIENT_STOCK" || issue.code === "MAX_QTY")
            ? await cartApi.update(String(issue.productId), maxQty)
            : await cartApi.remove(String(issue.productId));
      }
      return latest;
    },
    onSuccess: (cart) => {
      setCart(cart);
      toast.success("Cart updated");
    },
    onError,
  });

export const useApplyCoupon = () =>
  useMutation({
    mutationFn: (code: string) => cartApi.applyCoupon(code),
    onSuccess: (cart) => {
      setCart(cart);
      toast.success("Coupon applied");
    },
  });

export const useRemoveCoupon = () => useMutation({ mutationFn: cartApi.removeCoupon, onSuccess: setCart, onError });

/* ============================ Wishlist ============================ */

export const useWishlist = () => {
  const isAuthed = useIsAuthenticated();
  return useQuery({ queryKey: queryKeys.wishlist, queryFn: wishlistApi.get, enabled: isAuthed });
};

export const useWishlistIds = () => {
  const { data } = useWishlist();
  return useMemo(() => new Set((data?.items ?? []).map((p) => String(p._id))), [data]);
};

export const useToggleWishlist = () => {
  const requireAuth = useRequireAuth();
  const ids = useWishlistIds();
  const m = useMutation({
    mutationFn: ({ productId, liked }: { productId: string; liked: boolean }) =>
      liked ? wishlistApi.remove(productId) : wishlistApi.add(productId),
    onSuccess: (data, { liked }) => {
      queryClient.setQueryData(queryKeys.wishlist, data);
      Haptics.selectionAsync().catch(() => {});
      toast.success(liked ? "Removed from wishlist" : "Saved to wishlist");
    },
    onError,
  });
  return {
    ...m,
    isLiked: (productId: string) => ids.has(String(productId)),
    toggle: (productId: string) => requireAuth() && m.mutate({ productId, liked: ids.has(String(productId)) }),
  };
};
