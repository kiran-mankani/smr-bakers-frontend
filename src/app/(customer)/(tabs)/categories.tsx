import { useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AppImage, AppText, Button, EmptyState, ErrorView, LoadingView, ProductGridSkeleton, SearchBar } from "@/components/ui";
import { CategoryTile, TINTS } from "@/features/catalog/components/CategoryTile";
import { ProductCard } from "@/features/catalog/components/ProductCard";
import { useCategoryTree, useProducts } from "@/features/catalog/hooks";
import { SHOW_SCROLLBAR, useProductGrid } from "@/hooks/useProductGrid";
import { colors, radius, spacing } from "@/theme";
import type { Category } from "@/types/api";

const PAGE_SIZE = 20;
const RAIL_WIDTH = 84;

/* Two-pane browser: parent categories on the left, sub-categories and
   products of the selected one on the right (familiar grocery-app UX). */
export default function CategoriesScreen() {
  const tree = useCategoryTree();
  const [pickedId, setSelectedId] = useState<string>();

  // Derived: the first category is selected until the user picks one
  const selected = tree.data?.find((c) => c._id === pickedId) ?? tree.data?.[0];
  const selectedId = selected?._id;
  const products = useProducts({ category: selected?.slug, limit: PAGE_SIZE, sort: "popular" }, !!selected);
  const grid = useProductGrid({ chrome: RAIL_WIDTH, padding: spacing.md * 2, gap: spacing.sm });

  if (tree.isLoading) return <LoadingView />;
  if (tree.error) return <ErrorView error={tree.error} onRetry={tree.refetch} />;
  if (!tree.data?.length) return <EmptyState icon="grid-outline" title="No categories yet" message="Check back soon — we're stocking the shelves." />;

  const openProducts = (slug: string, title: string) => router.push({ pathname: "/products", params: { category: slug, title } });
  const items = products.data?.items ?? [];
  const total = products.data?.pagination?.total ?? items.length;

  return (
    <View style={styles.container}>
      <View style={styles.searchWrap}>
        <SearchBar onPressFake={() => router.push({ pathname: "/products", params: { focus: "1" } })} placeholder="Search milk, bread, eggs…" />
      </View>

      <View style={styles.panes}>
        <ScrollView style={styles.rail} contentContainerStyle={{ paddingVertical: spacing.xs }} showsVerticalScrollIndicator={SHOW_SCROLLBAR}>
          {tree.data.map((c, i) => (
            <RailItem key={c._id} category={c} index={i} active={c._id === selectedId} onPress={() => setSelectedId(c._id)} />
          ))}
        </ScrollView>

        {selected && (
          <FlatList
            key={`${selected._id}-${grid.columns}`}
            style={{ flex: 1 }}
            onLayout={grid.onLayout}
            data={items}
            keyExtractor={(p) => p._id}
            numColumns={grid.columns}
            columnWrapperStyle={{ gap: spacing.sm }}
            contentContainerStyle={{ padding: spacing.md, gap: spacing.sm, paddingBottom: spacing.xxl }}
            showsVerticalScrollIndicator={SHOW_SCROLLBAR}
            refreshing={products.isRefetching}
            onRefresh={products.refetch}
            ListHeaderComponent={
              <View style={{ marginBottom: spacing.xs }}>
                <View style={styles.titleRow}>
                  <View style={{ flex: 1 }}>
                    <AppText variant="h3" numberOfLines={1}>
                      {selected.name}
                    </AppText>
                    <AppText variant="caption" color={colors.textMuted}>
                      {products.isLoading ? " " : `${total} item${total === 1 ? "" : "s"}`}
                    </AppText>
                  </View>
                  <Pressable onPress={() => openProducts(selected.slug, selected.name)} hitSlop={8} style={styles.seeAll}>
                    <AppText variant="smallBold" color={colors.primary}>
                      See all
                    </AppText>
                    <Ionicons name="chevron-forward" size={14} color={colors.primary} />
                  </Pressable>
                </View>

                {!!selected.children?.length && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={SHOW_SCROLLBAR} contentContainerStyle={styles.subRow}>
                    {selected.children.map((sub, i) => (
                      <CategoryTile key={sub._id} category={sub} index={i + 1} size={56} onPress={() => openProducts(sub.slug, sub.name)} />
                    ))}
                  </ScrollView>
                )}
              </View>
            }
            ListEmptyComponent={
              products.isLoading ? (
                <ProductGridSkeleton count={4} />
              ) : (
                <EmptyState compact icon="basket-outline" title="Nothing here yet" message="Products in this category will appear here." />
              )
            }
            ListFooterComponent={
              total > items.length ? (
                <Button
                  title={`See all ${total} products`}
                  variant="secondary"
                  size="sm"
                  iconRight="arrow-forward"
                  onPress={() => openProducts(selected.slug, selected.name)}
                  style={{ marginTop: spacing.sm }}
                />
              ) : null
            }
            renderItem={({ item }) => <ProductCard product={item} style={grid.itemStyle} />}
          />
        )}
      </View>
    </View>
  );
}

function RailItem({ category, index, active, onPress }: { category: Category; index: number; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [styles.railItem, active && styles.railActive, pressed && !active && { backgroundColor: colors.surfaceMuted }]}
    >
      {active && <View style={styles.railIndicator} />}
      <View style={[styles.thumb, { backgroundColor: TINTS[index % TINTS.length] }, active && styles.thumbActive]}>
        {category.image ? (
          <AppImage uri={category.image} style={styles.thumbImage} contentFit="contain" />
        ) : (
          <Ionicons name="basket-outline" size={22} color={colors.primaryDark} />
        )}
      </View>
      <AppText
        variant="caption"
        align="center"
        numberOfLines={2}
        style={{ color: active ? colors.primaryDark : colors.textSecondary, fontWeight: active ? "700" : "500" }}
      >
        {category.name}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  searchWrap: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  panes: { flex: 1, flexDirection: "row" },
  rail: {
    width: RAIL_WIDTH,
    flexGrow: 0,
    backgroundColor: colors.surface,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: colors.border,
  },
  railItem: { alignItems: "center", gap: spacing.xs, paddingVertical: spacing.md, paddingHorizontal: spacing.xs },
  railActive: { backgroundColor: colors.primarySoft },
  railIndicator: {
    position: "absolute",
    left: 0,
    top: spacing.md,
    bottom: spacing.md,
    width: 4,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    backgroundColor: colors.primary,
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "transparent",
  },
  thumbActive: { borderColor: colors.primary, backgroundColor: colors.surface },
  thumbImage: { width: 40, height: 40 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  seeAll: { flexDirection: "row", alignItems: "center", gap: 2 },
  subRow: { gap: spacing.sm, paddingTop: spacing.md, paddingBottom: spacing.xs },
});
