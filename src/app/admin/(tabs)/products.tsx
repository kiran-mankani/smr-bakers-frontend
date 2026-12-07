import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { AppImage, AppText, Badge, ChipGroup, EmptyState, ErrorView, ListSkeleton, SearchBar } from "@/components/ui";
import { Fab } from "@/features/admin/components/StatCard";
import { flattenPages, useInfiniteProducts } from "@/features/catalog/hooks";
import { useDebounce } from "@/hooks/useDebounce";
import { colors, radius, shadow, spacing, layout, pageContainer } from "@/theme";
import { formatPrice, formatUnit } from "@/utils/format";
import type { Product, RecordStatus } from "@/types/api";

const STATUS_FILTERS: { label: string; value: RecordStatus | "" }[] = [
  { label: "All", value: "" },
  { label: "Active", value: "active" },
  { label: "Hidden", value: "inactive" },
];

export default function AdminProductsScreen() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<RecordStatus | "">("");
  const debounced = useDebounce(search.trim());
  const q = useInfiniteProducts({ search: debounced || undefined, status: status || undefined, sort: "newest" });
  const products = flattenPages(q.data);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ backgroundColor: colors.surface }}>
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}>
          <SearchBar value={search} onChangeText={setSearch} placeholder="Name, brand, SKU or barcode" />
        </View>
        <ChipGroup options={STATUS_FILTERS} value={status} onChange={setStatus} />
      </View>

      {q.error ? (
        <ErrorView error={q.error} onRetry={q.refetch} />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(p) => p._id}
          contentContainerStyle={{ ...pageContainer(layout.readableWidth), padding: spacing.lg, gap: spacing.sm, paddingBottom: 100, flexGrow: 1 }}
          renderItem={({ item }) => <ProductRow product={item} />}
          refreshing={q.isRefetching && !q.isFetchingNextPage}
          onRefresh={q.refetch}
          onEndReached={() => q.hasNextPage && !q.isFetchingNextPage && q.fetchNextPage()}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            q.isLoading ? (
              <ListSkeleton />
            ) : (
              <EmptyState icon="cube-outline" title="No products" message="Add your first product to start selling." actionLabel="Add product" onAction={() => router.push("/admin/product/edit")} />
            )
          }
          ListFooterComponent={q.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : undefined}
        />
      )}

      <Fab label="Add product" onPress={() => router.push("/admin/product/edit")} />
    </View>
  );
}

function ProductRow({ product }: { product: Product }) {
  const stockTone =
    product.stock <= 0
      ? { label: "Out of stock", color: colors.danger, bg: colors.dangerSoft }
      : product.stockStatus === "low-stock"
        ? { label: `Low: ${product.stock}`, color: colors.warning, bg: colors.warningSoft }
        : { label: `Stock: ${product.stock}`, color: colors.success, bg: colors.successSoft };

  return (
    <Pressable
      onPress={() => router.push({ pathname: "/admin/product/edit", params: { id: product._id } })}
      style={({ pressed }) => [styles.row, shadow(1), pressed && { opacity: 0.9 }]}
    >
      <AppImage uri={product.images[0]} style={styles.image} />
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="bodyBold" numberOfLines={1}>
          {product.name}
        </AppText>
        <AppText variant="small" muted numberOfLines={1}>
          {[product.brand, formatUnit(product.unit, product.unitValue), product.sku].filter(Boolean).join(" · ")}
        </AppText>
        <View style={{ flexDirection: "row", gap: spacing.xs, marginTop: 4, flexWrap: "wrap" }}>
          <Badge label={stockTone.label} color={stockTone.color} background={stockTone.bg} />
          {product.status === "inactive" && <Badge label="Hidden" color={colors.textSecondary} background={colors.surfaceMuted} icon="eye-off" />}
          {product.isFeatured && <Badge label="Featured" color={colors.accent} background={colors.accentSoft} icon="star" />}
        </View>
      </View>
      <View style={{ alignItems: "flex-end" }}>
        <AppText variant="bodyBold">{formatPrice(product.finalPrice)}</AppText>
        {product.discount > 0 && (
          <AppText variant="caption" color={colors.success}>
            −{product.discount}%
          </AppText>
        )}
        <AppText variant="caption" color={colors.textMuted}>
          {product.soldCount} sold
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.md, backgroundColor: colors.surface, borderRadius: radius.lg },
  image: { width: 60, height: 60, borderRadius: radius.md },
});
