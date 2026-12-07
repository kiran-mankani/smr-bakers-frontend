import { useState } from "react";
import { ActivityIndicator, FlatList, View } from "react-native";
import { router } from "expo-router";
import { ChipGroup, EmptyState, ErrorView, ListSkeleton } from "@/components/ui";
import { SignInPrompt } from "@/components/common/SignInPrompt";
import { OrderCard } from "@/features/orders/components/OrderCard";
import { useMyOrders } from "@/features/orders/hooks";
import { flattenPages } from "@/features/catalog/hooks";
import { useIsAuthenticated } from "@/store/authStore";
import { colors, spacing, layout, pageContainer } from "@/theme";
import { ORDER_FILTERS } from "@/utils/status";
import type { OrderStatus } from "@/types/api";

export default function OrdersScreen() {
  const isAuthed = useIsAuthenticated();
  const [status, setStatus] = useState<OrderStatus | "">("");
  const q = useMyOrders(status);

  if (!isAuthed) return <SignInPrompt icon="receipt-outline" title="Track your orders" message="Sign in to see your orders and their delivery status." />;

  const orders = flattenPages(q.data);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ backgroundColor: colors.surface }}>
        <ChipGroup options={ORDER_FILTERS} value={status} onChange={setStatus} />
      </View>
      {q.error ? (
        <ErrorView error={q.error} onRetry={q.refetch} />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(o) => o._id}
          contentContainerStyle={{ ...pageContainer(layout.readableWidth), padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
          renderItem={({ item }) => <OrderCard order={item} onPress={() => router.push({ pathname: "/order/[id]", params: { id: item._id } })} />}
          refreshing={q.isRefetching && !q.isFetchingNextPage}
          onRefresh={q.refetch}
          onEndReached={() => q.hasNextPage && !q.isFetchingNextPage && q.fetchNextPage()}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            q.isLoading ? (
              <ListSkeleton />
            ) : (
              <EmptyState
                icon="receipt-outline"
                title={status ? "No orders here" : "No orders yet"}
                message={status ? "Try another filter." : "When you place an order it will show up here."}
                actionLabel={status ? undefined : "Start shopping"}
                onAction={() => router.navigate("/")}
              />
            )
          }
          ListFooterComponent={q.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : undefined}
        />
      )}
    </View>
  );
}
