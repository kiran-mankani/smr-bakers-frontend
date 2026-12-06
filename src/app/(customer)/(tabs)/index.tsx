import { useState } from "react";
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AppText, IconButton, SearchBar, SectionHeader, Skeleton } from "@/components/ui";
import { CategoryTile } from "@/features/catalog/components/CategoryTile";
import { ProductCard } from "@/features/catalog/components/ProductCard";
import { ProductRail } from "@/features/catalog/components/ProductRail";
import { useCategoryTree, useProducts, useStoreConfig } from "@/features/catalog/hooks";
import { useUnreadCount } from "@/features/notifications/hooks";
import { queryClient } from "@/api/queryClient";
import { useCurrentUser, useIsAuthenticated } from "@/store/authStore";
import { SHOW_SCROLLBAR, useProductGrid } from "@/hooks/useProductGrid";
import { colors, radius, shadow, spacing } from "@/theme";
import { formatPrice, greeting } from "@/utils/format";

export default function HomeScreen() {
  const user = useCurrentUser();
  const isAuthed = useIsAuthenticated();
  const unread = useUnreadCount();
  const [refreshing, setRefreshing] = useState(false);

  const config = useStoreConfig();
  const categories = useCategoryTree();
  const deals = useProducts({ onSale: true, sort: "discount", limit: 10, inStock: true });
  const featured = useProducts({ featured: true, limit: 8 });
  const popular = useProducts({ sort: "popular", limit: 10, inStock: true });
  const fresh = useProducts({ sort: "newest", limit: 10 });
  const grid = useProductGrid({ chrome: spacing.lg * 2, gap: spacing.md });

  const defaultAddress = user?.addresses?.find((a) => a.isDefault) ?? user?.addresses?.[0];

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries();
    setRefreshing(false);
  };

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={SHOW_SCROLLBAR}
        contentContainerStyle={{ paddingBottom: spacing.xxxl }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} tintColor={colors.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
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
        <View style={[styles.banner, shadow(2)]}>
          <View style={{ flex: 1, gap: 4 }}>
            <AppText variant="caption" color="#C8F0D9" style={{ fontWeight: "700", letterSpacing: 1 }}>
              {config.data?.storeName?.toUpperCase() ?? "FRESH DAILY"}
            </AppText>
            <AppText variant="h2" color={colors.textInverse}>
              Free delivery on orders above {formatPrice(config.data?.freeDeliveryThreshold ?? 3000)}
            </AppText>
            <Pressable onPress={() => router.push({ pathname: "/products", params: { onSale: "1", title: "Deals" } })} style={styles.bannerCta}>
              <AppText variant="smallBold" color={colors.primaryDark}>
                Shop deals
              </AppText>
              <Ionicons name="arrow-forward" size={14} color={colors.primaryDark} />
            </Pressable>
          </View>
          <Ionicons name="bicycle" size={84} color="rgba(255,255,255,0.25)" style={{ position: "absolute", right: 8, bottom: 4 }} />
        </View>

        {/* Categories */}
        <View style={{ marginTop: spacing.xxl }}>
          <SectionHeader title="Shop by category" actionLabel="See all" onAction={() => router.push("/categories")} style={{ paddingHorizontal: spacing.lg }} />
          {categories.isLoading ? (
            <View style={{ flexDirection: "row", gap: spacing.md, paddingHorizontal: spacing.lg }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <Skeleton key={i} width={72} height={96} rounded={radius.lg} />
              ))}
            </View>
          ) : (
            <FlatList
              horizontal
              data={categories.data ?? []}
              keyExtractor={(c) => c._id}
              showsHorizontalScrollIndicator={SHOW_SCROLLBAR}
              contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.xs, paddingBottom: SHOW_SCROLLBAR ? spacing.sm : 0 }}
              renderItem={({ item, index }) => (
                <CategoryTile
                  category={item}
                  index={index}
                  onPress={() => router.push({ pathname: "/products", params: { category: item.slug, title: item.name } })}
                />
              )}
            />
          )}
        </View>

        <ProductRail
          title="🔥 Today's deals"
          products={deals.data?.items}
          loading={deals.isLoading}
          onSeeAll={() => router.push({ pathname: "/products", params: { onSale: "1", title: "Deals" } })}
        />

        <ProductRail
          title="Best sellers"
          products={popular.data?.items}
          loading={popular.isLoading}
          onSeeAll={() => router.push({ pathname: "/products", params: { sort: "popular", title: "Best sellers" } })}
        />

        {!!featured.data?.items.length && (
          <View style={{ marginTop: spacing.xxl, paddingHorizontal: spacing.lg }}>
            <SectionHeader
              title="Featured picks"
              actionLabel="See all"
              onAction={() => router.push({ pathname: "/products", params: { featured: "1", title: "Featured" } })}
            />
            <View style={styles.grid} onLayout={grid.onLayout}>
              {featured.data.items.map((p) => (
                <ProductCard key={p._id} product={p} style={{ width: grid.cardWidth }} />
              ))}
            </View>
          </View>
        )}

        <ProductRail
          title="New arrivals"
          products={fresh.data?.items}
          loading={fresh.isLoading}
          onSeeAll={() => router.push({ pathname: "/products", params: { sort: "newest", title: "New arrivals" } })}
        />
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
    minHeight: 140,
  },
  bannerCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    marginTop: spacing.sm,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
});
