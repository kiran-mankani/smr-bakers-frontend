import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";
import { queryClient, queryKeys } from "@/api/queryClient";
import type { ProductQuery } from "@/types/api";
import { catalogApi } from "./api";

export const useStoreConfig = () =>
  useQuery({ queryKey: queryKeys.config, queryFn: catalogApi.config, staleTime: 30 * 60_000 });

export const useCategoryTree = () =>
  useQuery({ queryKey: queryKeys.categories.tree, queryFn: catalogApi.categoryTree, staleTime: 10 * 60_000 });

export const useCategories = (params: Parameters<typeof catalogApi.categories>[0] = {}) =>
  useQuery({ queryKey: queryKeys.categories.list(params), queryFn: () => catalogApi.categories(params) });

/* Non-paginated slice, e.g. "Featured" row on Home */
export const useProducts = (params: ProductQuery, enabled = true) =>
  useQuery({ queryKey: queryKeys.products.list(params), queryFn: () => catalogApi.products(params), enabled });

/* Infinite list for browse / search / admin screens */
export const useInfiniteProducts = (params: Omit<ProductQuery, "page">) =>
  useInfiniteQuery({
    queryKey: queryKeys.products.list({ ...params, infinite: true }),
    queryFn: ({ pageParam }) => catalogApi.products({ limit: 20, ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.pagination.page < last.pagination.pages ? last.pagination.page + 1 : undefined),
  });

export const useProduct = (idOrSlug?: string) =>
  useQuery({
    queryKey: queryKeys.products.detail(idOrSlug ?? ""),
    queryFn: () => catalogApi.product(idOrSlug!),
    enabled: !!idOrSlug,
  });

export const useRelatedProducts = (idOrSlug?: string) =>
  useQuery({
    queryKey: queryKeys.products.related(idOrSlug ?? ""),
    queryFn: () => catalogApi.related(idOrSlug!),
    enabled: !!idOrSlug,
  });

export const useBrands = () => useQuery({ queryKey: queryKeys.products.brands, queryFn: catalogApi.brands });

export const useProductReviews = (productId?: string) =>
  useQuery({
    queryKey: queryKeys.products.reviews(productId ?? ""),
    queryFn: () => catalogApi.reviews(productId!),
    enabled: !!productId,
  });

export const useAddReview = (productId: string) =>
  useMutation({
    mutationFn: (body: { rating: number; comment?: string }) => catalogApi.addReview(productId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.reviews(productId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.products.detail(productId) });
    },
  });

/* Flatten infinite pages */
export const flattenPages = <T>(data?: { pages: { items: T[] }[] }) => data?.pages.flatMap((p) => p.items) ?? [];

/* Picture for a category tile: its own image, else the photo of its most
   popular product (one tiny cached request per category). */
export const useCategoryCover = (category: { image?: string; slug: string }) => {
  const fallback = useProducts({ category: category.slug, sort: "popular", limit: 1 }, !category.image);
  return category.image || fallback.data?.items[0]?.images[0] || "";
};
