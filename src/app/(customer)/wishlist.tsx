import { FlatList } from "react-native";
import { router } from "expo-router";
import { EmptyState, ErrorView, ListSkeleton } from "@/components/ui";
import { ProductCard } from "@/features/catalog/components/ProductCard";
import { useWishlist } from "@/features/cart/hooks";
import { spacing, layout, pageContainer } from "@/theme";
import { SHOW_SCROLLBAR } from "@/hooks/useProductGrid";

export default function WishlistScreen() {
  const q = useWishlist();
  if (q.isLoading) return <ListSkeleton rows={5} />;
  if (q.error) return <ErrorView error={q.error} onRetry={q.refetch} />;

  return (
    <FlatList
      data={q.data?.items ?? []}
      keyExtractor={(p) => p._id}
      showsVerticalScrollIndicator={SHOW_SCROLLBAR}
      contentContainerStyle={{ ...pageContainer(layout.readableWidth), padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
      renderItem={({ item }) => <ProductCard product={item} variant="row" />}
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
