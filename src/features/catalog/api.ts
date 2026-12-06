import { api, cleanParams } from "@/api/client";
import type {
  Category,
  CategoryInput,
  Paginated,
  Product,
  ProductInput,
  ProductQuery,
  Review,
  ReviewList,
  StoreConfig,
} from "@/types/api";

export const catalogApi = {
  config: () => api.get<StoreConfig>("/config"),

  /* Categories */
  categoryTree: () => api.get<Category[]>("/categories/tree"),
  categories: (params: { parent?: string; search?: string; featured?: boolean; status?: string; limit?: number } = {}) =>
    api.get<Paginated<Category>>("/categories", { params: cleanParams(params) }),
  category: (idOrSlug: string) => api.get<Category>(`/categories/${idOrSlug}`),

  /* Products */
  products: (params: ProductQuery = {}) => api.get<Paginated<Product>>("/products", { params: cleanParams(params) }),
  product: (idOrSlug: string) => api.get<Product>(`/products/${idOrSlug}`),
  related: (idOrSlug: string) => api.get<Product[]>(`/products/${idOrSlug}/related`, { params: { limit: 10 } }),
  brands: () => api.get<string[]>("/products/brands"),

  /* Reviews */
  reviews: (productId: string, page = 1) =>
    api.get<ReviewList>(`/products/${productId}/reviews`, { params: { page, limit: 10 } }),
  addReview: (productId: string, body: { rating: number; comment?: string }) =>
    api.post<Review>(`/products/${productId}/reviews`, body),

  /* Admin writes */
  createProduct: (body: ProductInput) => api.post<Product>("/products", body),
  updateProduct: (id: string, body: ProductInput) => api.put<Product>(`/products/${id}`, body),
  deleteProduct: (id: string) => api.delete<{ message: string; archived: boolean }>(`/products/${id}`),
  createCategory: (body: CategoryInput) => api.post<Category>("/categories", body),
  updateCategory: (id: string, body: CategoryInput) => api.put<Category>(`/categories/${id}`, body),
  deleteCategory: (id: string) => api.delete<{ message: string }>(`/categories/${id}`),
};
