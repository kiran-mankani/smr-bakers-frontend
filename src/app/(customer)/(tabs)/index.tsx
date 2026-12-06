import { useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AppText, IconButton, SearchBar, SectionHeader, Skeleton } from "@/components/ui";
import { BrandMark } from "@/components/common/BrandMark";
import { MenuButton } from "@/components/common/MenuDrawer";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import { CategoryGrid } from "@/features/catalog/components/CategoryCard";
import { useCategoryTree, useStoreConfig } from "@/features/catalog/hooks";
import { useUnreadCount } from "@/features/notifications/hooks";
import { queryClient } from "@/api/queryClient";
import { useCurrentUser, useIsAuthenticated } from "@/store/authStore";
import { SHOW_SCROLLBAR } from "@/hooks/useProductGrid";
import { colors, radius, shadow, spacing, layout, pageContainer } from "@/theme";
import { formatPrice, greeting } from "@/utils/format";
import type { Category } from "@/types/api";

export default function HomeScreen() {
  const user = useCurrentUser();
  const isAuthed = useIsAuthenticated();
  const unread = useUnreadCount();
  const [refreshing, setRefreshing] = useState(false);

  const config = useStoreConfig();
  const categories = useCategoryTree();
  const { isTablet } = useBreakpoint();

  const defaultAddress = user?.addresses?.find((a) => a.isDefault) ?? user?.addresses?.[0];

  /* Opens the category page (side rail + products with prices, sort & filters) */
  const openCategory = (c: Category) => router.navigate({ pathname: "/categories", params: { category: c.slug } });

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries();
    setRefreshing(false);
  };

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={SHOW_SCROLLBAR}
        contentContainerStyle={{ ...pageContainer(layout.maxWidth), paddingBottom: spacing.xxxl }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} tintColor={colors.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          {/* The sidebar already shows the brand on wide screens */}
          {!isTablet && <MenuButton />}
          {!isTablet && <BrandMark size={40} showText={false} />}
          <View style={{ flex: 1 }}>
            <AppText variant="small" muted>
              {greeting()}
              {user ? `, ${user.name.split(" ")[0]}` : ""} 👋
            </AppText>
            <Pressable
              onPress={() => (isAuthed ? router.push("/addresses") : router.push("/login"))}
              style={styles.deliverTo}
              hitSlop={6}
            >
              <Ionicons name="location" size={16} color={colors.primary} />
              <AppText variant="h3" numberOfLines={1} style={{ flexShrink: 1 }}>
                {defaultAddress ? `${defaultAddress.label} · ${defaultAddress.area || defaultAddress.city}` : "Set delivery address"}
              </AppText>
              <Ionicons name="chevron-down" size={16} color={colors.text} />
            </Pressable>
          </View>
          <IconButton
            icon="notifications-outline"
            badge={unread}
            accessibilityLabel="Notifications"
            onPress={() => (isAuthed ? router.push("/notifications") : router.push("/login"))}
          />
        </View>

        <View style={{ paddingHorizontal: spacing.lg }}>
          <SearchBar onPressFake={() => router.push({ pathname: "/products", params: { focus: "1" } })} placeholder="Search milk, bread, eggs…" />
        </View>

        {/* Promo banner */}
        <View style={[styles.banner, shadow(2), isTablet && styles.bannerWide]}>
          {/* Decorative rings, echoing the round SMR seal */}
          <View pointerEvents="none" style={[styles.ring, { width: 220, height: 220, right: -60, top: -70 }]} />
          <View pointerEvents="none" style={[styles.ring, { width: 140, height: 140, right: 40, bottom: -80, opacity: 0.5 }]} />
          <View style={{ flex: 1, gap: spacing.xs + 2, maxWidth: 520 }}>
            <View style={styles.eyebrow}>
              <Ionicons name="sparkles" size={12} color={colors.primary} />
              <AppText variant="caption" color={colors.primary} style={{ fontWeight: "800", letterSpacing: 1 }}>
                {config.data?.storeName?.toUpperCase() ?? "FRESH DAILY"}
              </AppText>
            </View>
            <AppText variant={isTablet ? "display" : "h2"} color={colors.textInverse}>
              Free delivery on orders above {formatPrice(config.data?.freeDeliveryThreshold ?? 3000)}
            </AppText>
            <AppText variant="small" color={colors.cream} style={{ opacity: 0.85 }}>
              Freshly baked every morning — cakes, breads & sweets.
            </AppText>
            <Pressable onPress={() => router.navigate("/categories")} style={styles.bannerCta}>
              <AppText variant="smallBold" color={colors.primaryDark}>
                Explore categories
              </AppText>
              <Ionicons name="arrow-forward" size={14} color={colors.primaryDark} />
            </Pressable>
          </View>
          <Ionicons
            name="bicycle"
            size={isTablet ? 120 : 84}
            color="rgba(242,232,213,0.22)"
            style={{ position: "absolute", right: isTablet ? 40 : 8, bottom: isTablet ? 20 : 4 }}
          />
        </View>

        {/* Categories */}
        <View style={{ marginTop: spacing.xxl }}>
          <SectionHeader title="Shop by category" actionLabel="See all" onAction={() => router.navigate("/categories")} style={{ paddingHorizontal: spacing.lg }} />
          <View style={{ paddingHorizontal: spacing.lg }}>
            {categories.isLoading ? (
              <View style={styles.skeletonRow}>
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} height={150} rounded={radius.lg} style={{ flex: 1 }} />
                ))}
              </View>
            ) : (
              <CategoryGrid categories={categories.data ?? []} onOpen={openCategory} />
            )}
          </View>
        </View>

        {/* One section per category that has sub-categories, like aisles in the shop */}
        {(categories.data ?? [])
          .filter((c) => !!c.children?.length)
          .map((parent) => (
            <View key={parent._id} style={{ marginTop: spacing.xxl, paddingHorizontal: spacing.lg }}>
              <SectionHeader title={parent.name} actionLabel="See all" onAction={() => openCategory(parent)} />
              <CategoryGrid categories={parent.children ?? []} onOpen={openCategory} />
            </View>
          ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  deliverTo: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 },
  banner: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
    overflow: "hidden",
    minHeight: 160,
    justifyContent: "center",
  },
  bannerWide: { padding: spacing.xxxl, minHeight: 220 },
  ring: {
    position: "absolute",
    borderRadius: 999,
    borderWidth: 18,
    borderColor: "rgba(242,232,213,0.08)",
  },
  eyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    backgroundColor: colors.cream,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.pill,
    marginBottom: spacing.xs,
  },
  bannerCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    backgroundColor: colors.cream,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    marginTop: spacing.md,
  },
  skeletonRow: { flexDirection: "row", gap: spacing.md },
});
