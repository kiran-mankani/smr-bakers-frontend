import { useLayoutEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from "react-native";
import { useLocalSearchParams, useNavigation } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AppText, Chip, EmptyState, ErrorView, ProductGridSkeleton, SearchBar, SelectSheet } from "@/components/ui";
import { ProductCard } from "@/features/catalog/components/ProductCard";
import { flattenPages, useInfiniteProducts } from "@/features/catalog/hooks";
import { useDebounce } from "@/hooks/useDebounce";
import { SHOW_SCROLLBAR, useProductGrid } from "@/hooks/useProductGrid";
import { colors, radius, spacing } from "@/theme";
import type { ProductSort } from "@/types/api";

const SORTS: { label: string; value: ProductSort }[] = [
  { label: "Relevance / newest", value: "newest" },
  { label: "Best selling", value: "popular" },
  { label: "Price: low to high", value: "price_asc" },
  { label: "Price: high to low", value: "price_desc" },
  { label: "Biggest discount", value: "discount" },
  { label: "Top rated", value: "rating" },
  { label: "Name A–Z", value: "name" },
];

/* Search + browse. Params: category, title, search, sort, onSale, featured, focus */
export default function ProductsScreen() {
  const params = useLocalSearchParams<{
    category?: string;
    title?: string;
    search?: string;
    sort?: ProductSort;
    onSale?: string;
    featured?: string;
    focus?: string;
  }>();
  const navigation = useNavigation();

  const [search, setSearch] = useState(params.search ?? "");
  const [sort, setSort] = useState<ProductSort>(params.sort ?? "newest");
  const [onSale, setOnSale] = useState(params.onSale === "1");
  const [inStock, setInStock] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const debounced = useDebounce(search.trim());

  useLayoutEffect(() => {
    navigation.setOptions({ title: params.title ?? (params.focus ? "Search" : "All products") });
  }, [navigation, params.title, params.focus]);

  const query = useMemo(
    () => ({
      search: debounced || undefined,
      category: params.category,
      featured: params.featured === "1" || undefined,
      onSale: onSale || undefined,
      inStock: inStock || undefined,
      sort,
    }),
    [debounced, params.category, params.featured, onSale, inStock, sort]
  );

  const q = useInfiniteProducts(query);
  const grid = useProductGrid({ padding: spacing.lg * 2, gap: spacing.md });
  const products = flattenPages(q.data);
  const total = q.data?.pages[0]?.pagination.total ?? 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.toolbar}>
        <SearchBar value={search} onChangeText={setSearch} autoFocus={params.focus === "1"} placeholder="Search products, brands…" />
        <View style={styles.filters}>
          <Pressable onPress={() => setSortOpen(true)} style={styles.sortBtn}>
            <Ionicons name="swap-vertical" size={16} color={colors.text} />
            <AppText variant="smallBold">Sort</AppText>
          </Pressable>
          <Chip label="On sale" icon="pricetag-outline" selected={onSale} onPress={() => setOnSale((v) => !v)} />
          <Chip label="In stock" icon="checkmark-circle-outline" selected={inStock} onPress={() => setInStock((v) => !v)} />
        </View>
      </View>

      {q.error ? (
        <ErrorView error={q.error} onRetry={q.refetch} />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(p) => p._id}
          key={`cols-${grid.columns}`}
          onLayout={grid.onLayout}
          numColumns={grid.columns}
          columnWrapperStyle={{ gap: spacing.md }}
          showsVerticalScrollIndicator={SHOW_SCROLLBAR}
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
          keyboardDismissMode="on-drag"
          ListHeaderComponent={
            q.data ? (
              <AppText variant="small" muted>
                {total} product{total === 1 ? "" : "s"}
                {debounced ? ` for "${debounced}"` : ""}
              </AppText>
            ) : null
          }
          renderItem={({ item }) => <ProductCard product={item} style={grid.itemStyle} />}
          onEndReached={() => q.hasNextPage && !q.isFetchingNextPage && q.fetchNextPage()}
          onEndReachedThreshold={0.4}
          refreshing={q.isRefetching && !q.isFetchingNextPage}
          onRefresh={q.refetch}
          ListEmptyComponent={
            q.isLoading ? (
              <ProductGridSkeleton />
            ) : (
              <EmptyState
                icon="search-outline"
                title="No products found"
                message={debounced ? "Try a different word or remove filters." : "Nothing matches these filters yet."}
              />
            )
          }
          ListFooterComponent={q.isFetchingNextPage ? <ActivityIndicator color={colors.primary} style={{ margin: spacing.lg }} /> : null}
        />
      )}

      <SelectSheet visible={sortOpen} onClose={() => setSortOpen(false)} title="Sort by" options={SORTS} value={sort} onSelect={setSort} />
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    paddingTop: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  filters: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.sm },
  sortBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    height: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
