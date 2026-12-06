import { FlatList } from "react-native";
import { router } from "expo-router";
import { EmptyState, ErrorView, ProductGridSkeleton } from "@/components/ui";
import { ProductCard } from "@/features/catalog/components/ProductCard";
import { useWishlist } from "@/features/cart/hooks";
import { spacing } from "@/theme";
import { SHOW_SCROLLBAR, useProductGrid } from "@/hooks/useProductGrid";

export default function WishlistScreen() {
  const q = useWishlist();
  const grid = useProductGrid({ padding: spacing.lg * 2, gap: spacing.md });
  if (q.isLoading) return <ProductGridSkeleton />;
  if (q.error) return <ErrorView error={q.error} onRetry={q.refetch} />;

  return (
    <FlatList
      data={q.data?.items ?? []}
      keyExtractor={(p) => p._id}
      key={`cols-${grid.columns}`}
      onLayout={grid.onLayout}
      numColumns={grid.columns}
      showsVerticalScrollIndicator={SHOW_SCROLLBAR}
      columnWrapperStyle={{ gap: spacing.md }}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
      renderItem={({ item }) => <ProductCard product={item} style={grid.itemStyle} />}
      refreshing={q.isRefetching}
      onRefresh={q.refetch}
      ListEmptyComponent={
        <EmptyState
          icon="heart-outline"
          title="No favourites yet"
          message="Tap the heart on any product to save it here."
          actionLabel="Explore products"
          onAction={() => router.navigate("/")}
        />
      }
    />
  );
}
