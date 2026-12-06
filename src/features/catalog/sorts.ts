import type { ProductSort } from "@/types/api";

/* Sort options shared by the browse/search and category screens */
export const PRODUCT_SORTS: { label: string; value: ProductSort }[] = [
  { label: "Relevance / newest", value: "newest" },
  { label: "Best selling", value: "popular" },
  { label: "Price: low to high", value: "price_asc" },
  { label: "Price: high to low", value: "price_desc" },
  { label: "Biggest discount", value: "discount" },
  { label: "Top rated", value: "rating" },
  { label: "Name A–Z", value: "name" },
];
