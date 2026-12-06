import { useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AppText, Badge, ChipGroup, EmptyState, ErrorView, ListSkeleton, ProgressBar } from "@/components/ui";
import { Fab } from "@/features/admin/components/StatCard";
import { useCoupons } from "@/features/admin/hooks";
import { flattenPages } from "@/features/catalog/hooks";
import { colors, radius, shadow, spacing, layout, pageContainer } from "@/theme";
import { formatDate, formatPrice } from "@/utils/format";
import type { Coupon } from "@/types/api";

const FILTERS = [
  { label: "All", value: "" },
  { label: "Active", value: "true" },
  { label: "Inactive", value: "false" },
];

export default function CouponsScreen() {
  const [active, setActive] = useState("");
  const q = useCoupons({ active: active || undefined });

  return (
    <View style={{ flex: 1 }}>
      <View style={{ backgroundColor: colors.surface }}>
        <ChipGroup options={FILTERS} value={active} onChange={setActive} />
      </View>
      {q.error ? (
        <ErrorView error={q.error} onRetry={q.refetch} />
      ) : (
        <FlatList
          data={flattenPages(q.data)}
          keyExtractor={(c) => c._id}
          contentContainerStyle={{ ...pageContainer(layout.readableWidth), padding: spacing.lg, gap: spacing.md, paddingBottom: 100, flexGrow: 1 }}
          renderItem={({ item }) => <CouponRow coupon={item} />}
          refreshing={q.isRefetching}
          onRefresh={q.refetch}
          onEndReached={() => q.hasNextPage && q.fetchNextPage()}
          ListEmptyComponent={q.isLoading ? <ListSkeleton /> : <EmptyState icon="pricetags-outline" title="No coupons" message="Create a code like WELCOME10 to reward customers." />}
        />
      )}
      <Fab label="New coupon" onPress={() => router.push("/admin/coupon/edit")} />
    </View>
  );
}

function CouponRow({ coupon }: { coupon: Coupon }) {
  const expired = new Date(coupon.expiresAt) < new Date();
  const off = coupon.type === "percentage" ? `${coupon.value}% OFF` : `${formatPrice(coupon.value)} OFF`;
  const status = !coupon.isActive
    ? { label: "Inactive", color: colors.textSecondary, bg: colors.surfaceMuted }
    : expired
      ? { label: "Expired", color: colors.danger, bg: colors.dangerSoft }
      : { label: "Active", color: colors.success, bg: colors.successSoft };

  return (
    <Pressable
      onPress={() => router.push({ pathname: "/admin/coupon/edit", params: { id: coupon._id } })}
      style={({ pressed }) => [styles.card, shadow(1), pressed && { opacity: 0.9 }]}
    >
      <View style={styles.stub}>
        <Ionicons name="pricetag" size={18} color={colors.textInverse} />
        <AppText variant="caption" color={colors.textInverse} align="center" style={{ fontWeight: "800" }}>
          {off}
        </AppText>
      </View>
      <View style={{ flex: 1, padding: spacing.md, gap: 4 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <AppText variant="h3" style={{ letterSpacing: 1 }}>
            {coupon.code}
          </AppText>
          <Badge label={status.label} color={status.color} background={status.bg} />
        </View>
        {!!coupon.description && (
          <AppText variant="small" muted numberOfLines={1}>
            {coupon.description}
          </AppText>
        )}
        <AppText variant="caption" color={colors.textMuted}>
          Min {formatPrice(coupon.minOrderAmount)} · until {formatDate(coupon.expiresAt)}
        </AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          Used {coupon.usedCount}
          {coupon.usageLimit ? ` / ${coupon.usageLimit}` : " times"}
        </AppText>
        {!!coupon.usageLimit && <ProgressBar progress={coupon.usedCount / coupon.usageLimit} color={colors.accent} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", backgroundColor: colors.surface, borderRadius: radius.lg, overflow: "hidden" },
  stub: { width: 84, backgroundColor: colors.accent, alignItems: "center", justifyContent: "center", gap: 4, padding: spacing.sm },
});
