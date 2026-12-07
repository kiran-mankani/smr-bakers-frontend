import { useState } from "react";
import { ActivityIndicator, FlatList, View } from "react-native";
import { AppImage, AppText, Badge, Button, Card, ChipGroup, EmptyState, ErrorView, ListSkeleton, Stars } from "@/components/ui";
import { useAdminReviews, useSetReviewVisibility } from "@/features/admin/hooks";
import { flattenPages } from "@/features/catalog/hooks";
import { colors, radius, spacing, layout, pageContainer } from "@/theme";
import { timeAgo } from "@/utils/format";

const FILTERS = [
  { label: "All", value: "" },
  { label: "Hidden", value: "false" },
  { label: "1★", value: "1" },
  { label: "2★", value: "2" },
  { label: "5★", value: "5" },
];

export default function AdminReviewsScreen() {
  const [filter, setFilter] = useState("");
  const params = filter === "false" ? { visible: "false" } : filter ? { rating: Number(filter) } : {};
  const q = useAdminReviews(params);
  const visibility = useSetReviewVisibility();

  return (
    <View style={{ flex: 1 }}>
      <View style={{ backgroundColor: colors.surface }}>
        <ChipGroup options={FILTERS} value={filter} onChange={setFilter} />
      </View>
      {q.error ? (
        <ErrorView error={q.error} onRetry={q.refetch} />
      ) : (
        <FlatList
          data={flattenPages(q.data)}
          keyExtractor={(r) => r._id}
          contentContainerStyle={{ ...pageContainer(layout.readableWidth), padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
          refreshing={q.isRefetching && !q.isFetchingNextPage}
          onRefresh={q.refetch}
          onEndReached={() => q.hasNextPage && !q.isFetchingNextPage && q.fetchNextPage()}
          ListFooterComponent={q.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : undefined}
          ListEmptyComponent={q.isLoading ? <ListSkeleton /> : <EmptyState icon="star-outline" title="No reviews" />}
          renderItem={({ item: r }) => {
            const product = typeof r.productId === "object" ? r.productId : null;
            return (
              <Card style={{ gap: spacing.sm, opacity: r.isVisible ? 1 : 0.75 }}>
                <View style={{ flexDirection: "row", gap: spacing.md, alignItems: "center" }}>
                  <AppImage uri={product?.images?.[0]} style={{ width: 40, height: 40, borderRadius: radius.sm }} />
                  <View style={{ flex: 1 }}>
                    <AppText variant="bodyBold" numberOfLines={1}>
                      {product?.name ?? "Product"}
                    </AppText>
                    <AppText variant="caption" color={colors.textMuted}>
                      {r.userId?.name ?? "Customer"} · {timeAgo(r.createdAt)}
                    </AppText>
                  </View>
                  {!r.isVisible && <Badge label="Hidden" color={colors.textSecondary} background={colors.surfaceMuted} icon="eye-off" />}
                </View>
                <Stars rating={r.rating} />
                {!!r.comment && <AppText>{r.comment}</AppText>}
                <Button
                  title={r.isVisible ? "Hide review" : "Show review"}
                  icon={r.isVisible ? "eye-off-outline" : "eye-outline"}
                  variant={r.isVisible ? "outline" : "secondary"}
                  size="sm"
                  loading={visibility.isPending && visibility.variables?.id === r._id}
                  onPress={() => visibility.mutate({ id: r._id, isVisible: !r.isVisible })}
                />
              </Card>
            );
          }}
        />
      )}
    </View>
  );
}
