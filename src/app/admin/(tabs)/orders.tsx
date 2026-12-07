import { useState } from "react";
import { ActivityIndicator, FlatList, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { AppText, Badge, ChipGroup, EmptyState, ErrorView, ListSkeleton, SearchBar } from "@/components/ui";
import { OrderCard } from "@/features/orders/components/OrderCard";
import { useAdminOrders } from "@/features/admin/hooks";
import { flattenPages } from "@/features/catalog/hooks";
import { useDebounce } from "@/hooks/useDebounce";
import { colors, spacing, layout, pageContainer } from "@/theme";
import { ORDER_FILTERS, PAYMENT_STATUS_META } from "@/utils/status";
import type { OrderStatus, PaymentStatus } from "@/types/api";

export default function AdminOrdersScreen() {
  const params = useLocalSearchParams<{ status?: OrderStatus; paymentStatus?: PaymentStatus }>();
  const [status, setStatus] = useState<OrderStatus | "">(params.status ?? "");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | "">(params.paymentStatus ?? "");
  const [search, setSearch] = useState("");
  const debounced = useDebounce(search.trim());

  // Dashboard shortcuts navigate here with new params → re-apply them
  const paramsKey = `${params.status ?? ""}|${params.paymentStatus ?? ""}`;
  const [appliedKey, setAppliedKey] = useState(paramsKey);
  if (paramsKey !== appliedKey) {
    setAppliedKey(paramsKey);
    setStatus(params.status ?? "");
    setPaymentStatus(params.paymentStatus ?? "");
  }

  const q = useAdminOrders({ status, paymentStatus, search: debounced || undefined });
  const orders = flattenPages(q.data);
  const total = q.data?.pages[0]?.pagination.total;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ backgroundColor: colors.surface }}>
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}>
          <SearchBar value={search} onChangeText={setSearch} placeholder="Order #, customer name, phone, city" />
        </View>
        <ChipGroup options={ORDER_FILTERS} value={status} onChange={setStatus} />
        {!!paymentStatus && (
          <View style={{ flexDirection: "row", paddingHorizontal: spacing.lg, paddingBottom: spacing.sm, gap: spacing.sm, alignItems: "center" }}>
            <Badge label={`Payment: ${PAYMENT_STATUS_META[paymentStatus].label}`} color={colors.purple} background={colors.purpleSoft} />
            <AppText variant="smallBold" color={colors.primary} onPress={() => setPaymentStatus("")}>
              Clear
            </AppText>
          </View>
        )}
      </View>

      {q.error ? (
        <ErrorView error={q.error} onRetry={q.refetch} />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(o) => o._id}
          contentContainerStyle={{ ...pageContainer(layout.readableWidth), padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
          ListHeaderComponent={
            total !== undefined ? (
              <AppText variant="small" muted>
                {total} order{total === 1 ? "" : "s"}
              </AppText>
            ) : undefined
          }
          renderItem={({ item }) => <OrderCard order={item} showCustomer onPress={() => router.push(`/admin/order/${item._id}`)} />}
          refreshing={q.isRefetching && !q.isFetchingNextPage}
          onRefresh={q.refetch}
          onEndReached={() => q.hasNextPage && !q.isFetchingNextPage && q.fetchNextPage()}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={q.isLoading ? <ListSkeleton /> : <EmptyState icon="receipt-outline" title="No orders found" message="Try a different filter or search." />}
          ListFooterComponent={q.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : undefined}
        />
      )}
    </View>
  );
}
