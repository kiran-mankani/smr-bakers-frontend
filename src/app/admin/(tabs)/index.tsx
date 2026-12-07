import { useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppImage, AppText, Card, Divider, ErrorView, IconButton, ListSkeleton, OrderStatusBadge, SectionHeader, Skeleton } from "@/components/ui";
import { MenuButton } from "@/components/common/MenuDrawer";
import { useIsWide } from "@/components/common/SideTabBar";
import { AlertRow, StatCard } from "@/features/admin/components/StatCard";
import { SalesChart } from "@/features/admin/components/SalesChart";
import { useDashboard, useSalesReport } from "@/features/admin/hooks";
import { useUnreadCount } from "@/features/notifications/hooks";
import { queryClient } from "@/api/queryClient";
import { useCurrentUser } from "@/store/authStore";
import { colors, radius, spacing, layout, pageContainer } from "@/theme";
import { formatCompactPrice, formatPrice, greeting, timeAgo } from "@/utils/format";
import { ORDER_STATUS_META } from "@/utils/status";
import type { OrderStatus } from "@/types/api";

const PIPELINE: OrderStatus[] = ["pending", "confirmed", "packed", "out_for_delivery"];

export default function AdminDashboard() {
  const user = useCurrentUser();
  const wide = useIsWide();
  const unread = useUnreadCount();
  const dash = useDashboard();
  const [range] = useState(() => ({ from: new Date(Date.now() - 13 * 86400000).toISOString().slice(0, 10) }));
  const sales = useSalesReport({ from: range.from, groupBy: "day" });
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ["admin"] });
    setRefreshing(false);
  };

  const goOrders = (params: Record<string, string>) => router.navigate({ pathname: "/admin/orders", params });

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={{ ...pageContainer(layout.maxWidth), padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} tintColor={colors.primary} />}
      >
        <View style={styles.header}>
          {!wide && <MenuButton />}
          <View style={{ flex: 1 }}>
            <AppText variant="small" muted>
              {greeting()}, {user?.name.split(" ")[0]}
            </AppText>
            <AppText variant="h1">Store overview</AppText>
          </View>
          <IconButton icon="notifications-outline" badge={unread} onPress={() => router.push("/notifications")} accessibilityLabel="Notifications" />
        </View>

        {dash.error ? (
          <ErrorView error={dash.error} onRetry={dash.refetch} />
        ) : !dash.data ? (
          <ListSkeleton rows={4} />
        ) : (
          <>
            <View style={styles.grid}>
              <StatCard icon="cash-outline" label="Today's sales" value={formatCompactPrice(dash.data.totals.todaySales)} sub={`${dash.data.totals.todayOrders} orders today`} />
              <StatCard
                icon="wallet-outline"
                label="Revenue (paid)"
                value={formatCompactPrice(dash.data.totals.revenue)}
                color={colors.info}
                background={colors.infoSoft}
              />
              <StatCard
                icon="receipt-outline"
                label="Total orders"
                value={String(dash.data.totals.orders)}
                color={colors.accent}
                background={colors.accentSoft}
                onPress={() => goOrders({})}
              />
              <StatCard
                icon="people-outline"
                label="Customers"
                value={String(dash.data.totals.customers)}
                sub={`+${dash.data.totals.newCustomersToday} today`}
                color={colors.purple}
                background={colors.purpleSoft}
                onPress={() => router.push("/admin/customers")}
              />
            </View>

            <View style={{ gap: spacing.sm }}>
              <AlertRow
                icon="time-outline"
                label="orders awaiting confirmation"
                count={dash.data.totals.orderCounts.pending}
                color={colors.warning}
                background={colors.warningSoft}
                onPress={() => goOrders({ status: "pending" })}
              />
              <AlertRow
                icon="alert-circle-outline"
                label="products out of stock"
                count={dash.data.totals.outOfStockProducts}
                color={colors.danger}
                background={colors.dangerSoft}
                onPress={() => router.push("/admin/inventory")}
              />
              <AlertRow
                icon="trending-down-outline"
                label="products running low"
                count={dash.data.totals.lowStockProducts}
                color={colors.accent}
                background={colors.accentSoft}
                onPress={() => router.push("/admin/inventory")}
              />
              <AlertRow
                icon="refresh-outline"
                label="refunds pending"
                count={dash.data.totals.pendingRefunds}
                color={colors.purple}
                background={colors.purpleSoft}
                onPress={() => goOrders({ paymentStatus: "refund_pending" })}
              />
            </View>
          </>
        )}

        <Card>
          <AppText variant="h3" style={{ marginBottom: spacing.md }}>
            Daily sales
          </AppText>
          {sales.data ? <SalesChart report={sales.data} /> : <Skeleton height={200} />}
        </Card>

        {dash.data && (
          <>
            <Card>
              <AppText variant="h3" style={{ marginBottom: spacing.md }}>
                Order pipeline
              </AppText>
              <View style={{ flexDirection: "row", gap: spacing.sm }}>
                {PIPELINE.map((s) => {
                  const m = ORDER_STATUS_META[s];
                  return (
                    <Pressable
                      key={s}
                      style={[styles.pipe, { backgroundColor: m.background }]}
                      onPress={() => goOrders({ status: s })}
                    >
                      <AppText variant="h2" color={colors.text}>
                        {dash.data.totals.orderCounts[s]}
                      </AppText>
                      <AppText variant="caption" color={colors.textSecondary} align="center" numberOfLines={2}>
                        {m.label}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            </Card>

            <View>
              <SectionHeader title="Recent orders" actionLabel="View all" onAction={() => goOrders({})} />
              <Card padded={false}>
                {dash.data.recentOrders.length === 0 && (
                  <AppText muted style={{ padding: spacing.lg }}>
                    No orders yet.
                  </AppText>
                )}
                {dash.data.recentOrders.map((o, i) => (
                  <View key={o._id}>
                    {i > 0 && <Divider />}
                    <Pressable style={styles.orderRow} onPress={() => router.push(`/admin/order/${o._id}`)}>
                      <View style={{ flex: 1 }}>
                        <AppText variant="bodyBold">#{o.orderNumber}</AppText>
                        <AppText variant="small" muted numberOfLines={1}>
                          {typeof o.userId === "object" && o.userId ? o.userId.name : o.shippingAddress.fullName} · {timeAgo(o.createdAt)}
                        </AppText>
                      </View>
                      <View style={{ alignItems: "flex-end", gap: 4 }}>
                        <AppText variant="bodyBold">{formatPrice(o.total)}</AppText>
                        <OrderStatusBadge status={o.orderStatus} />
                      </View>
                    </Pressable>
                  </View>
                ))}
              </Card>
            </View>

            {dash.data.topProducts.length > 0 && (
              <View>
                <SectionHeader title="Top sellers" />
                <Card padded={false}>
                  {dash.data.topProducts.map((p, i) => (
                    <View key={String(p.productId)}>
                      {i > 0 && <Divider />}
                      <View style={styles.orderRow}>
                        <AppText variant="bodyBold" color={colors.textMuted} style={{ width: 18 }}>
                          {i + 1}
                        </AppText>
                        <AppImage uri={p.image} style={styles.thumb} />
                        <View style={{ flex: 1 }}>
                          <AppText variant="bodyBold" numberOfLines={1}>
                            {p.name}
                          </AppText>
                          <AppText variant="small" muted>
                            {p.quantity} sold
                          </AppText>
                        </View>
                        <AppText variant="bodyBold">{formatCompactPrice(p.revenue)}</AppText>
                      </View>
                    </View>
                  ))}
                </Card>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  pipe: { flex: 1, alignItems: "center", paddingVertical: spacing.md, paddingHorizontal: 4, borderRadius: radius.md, gap: 2 },
  orderRow: { flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg },
  thumb: { width: 40, height: 40, borderRadius: radius.sm },
});
