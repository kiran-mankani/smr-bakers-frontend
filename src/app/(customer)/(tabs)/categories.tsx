import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  AppImage,
  AppText,
  Chip,
  EmptyState,
  ErrorView,
  LoadingView,
  ListSkeleton,
  SearchBar,
  SelectSheet,
} from "@/components/ui";
import { ProductCard } from "@/features/catalog/components/ProductCard";
import { flattenPages, useCategoryCover, useCategoryTree, useInfiniteProducts, useProducts } from "@/features/catalog/hooks";
import { PRODUCT_SORTS } from "@/features/catalog/sorts";
import { SHOW_SCROLLBAR } from "@/hooks/useProductGrid";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import { colors, layout, radius, shadow, spacing } from "@/theme";
import type { Category, ProductSort } from "@/types/api";

type HoverState = { pressed: boolean; hovered?: boolean };

/* Category page. The side rail is dynamic: it shows only what belongs to the
   selected category — "All", then its sub-categories, or (when it has none)
   its brands — each with a picture. Products (with prices, sort and filters)
   are listed one per row on the right. Param `category` (slug) preselects a
   category or sub-category — Home links here. The pill under the search bar
   switches to another category. */
export default function CategoriesScreen() {
  const params = useLocalSearchParams<{ category?: string }>();
  const tree = useCategoryTree();
  const { isTablet } = useBreakpoint();
  const railWidth = isTablet ? 116 : 92;

  const [pickedSlug, setPickedSlug] = useState<string | undefined>(params.category);
  /* Rail selection: "" = all, "sub:<slug>" = sub-category, "brand:<name>" = brand */
  const [section, setSection] = useState<string>("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [sort, setSort] = useState<ProductSort>("popular");
  const [onSale, setOnSale] = useState(false);
  const [inStock, setInStock] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  // A new ?category= from Home re-selects (adjusting state during render, not in an effect)
  const [lastParam, setLastParam] = useState(params.category);
  if (params.category !== lastParam) {
    setLastParam(params.category);
    setPickedSlug(params.category);
    setSection("");
  }

  // The slug may be a top-level category or one of its sub-categories
  const { selected, linkedSub } = useMemo(() => {
    const list = tree.data ?? [];
    const top = list.find((c) => c.slug === pickedSlug);
    if (top) return { selected: top, linkedSub: "" };
    const parent = list.find((c) => c.children?.some((s) => s.slug === pickedSlug));
    if (parent) return { selected: parent, linkedSub: pickedSlug ?? "" };
    return { selected: list[0], linkedSub: "" };
  }, [tree.data, pickedSlug]);

  const activeSection = section || (linkedSub ? `sub:${linkedSub}` : "");
  const subSlug = activeSection.startsWith("sub:") ? activeSection.slice(4) : undefined;
  const brand = activeSection.startsWith("brand:") ? activeSection.slice(6) : undefined;
  const hasChildren = !!selected?.children?.length;

  // Brands inside this category (for categories without sub-categories), each
  // pictured by its most popular product
  const sample = useProducts({ category: selected?.slug, sort: "popular", limit: 100 }, !!selected && !hasChildren);
  const brands = useMemo(() => {
    const seen = new Map<string, string>();
    for (const p of sample.data?.items ?? []) {
      const b = p.brand?.trim();
      if (b && !seen.has(b)) seen.set(b, p.images[0] ?? "");
    }
    return [...seen].map(([name, image]) => ({ name, image }));
  }, [sample.data]);

  const query = useMemo(
    () => ({ category: subSlug || selected?.slug, brand, sort, onSale: onSale || undefined, inStock: inStock || undefined }),
    [subSlug, selected?.slug, brand, sort, onSale, inStock]
  );
  const products = useInfiniteProducts(query);

  /* Keep the selected rail item in view, scrolling smoothly */
  const railRef = useRef<ScrollViewInstance>(null);
  const itemY = useRef(new Map<string, number>());
  useEffect(() => {
    const y = itemY.current.get(activeSection);
    if (y !== undefined) railRef.current?.scrollTo({ y: Math.max(0, y - 120), animated: true });
  }, [activeSection]);
  // New category: the rail has new content, start from its top
  useEffect(() => {
    railRef.current?.scrollTo({ y: 0, animated: false });
  }, [selected?._id]);

  if (tree.isLoading) return <LoadingView />;
  if (tree.error) return <ErrorView error={tree.error} onRetry={tree.refetch} />;
  if (!tree.data?.length || !selected) {
    return <EmptyState icon="grid-outline" title="No categories yet" message="Check back soon — we're stocking the shelves." />;
  }

  const items = flattenPages(products.data);
  const total = products.data?.pages[0]?.pagination.total ?? 0;
  const sortLabel = PRODUCT_SORTS.find((s) => s.value === sort)?.label ?? "Sort";
  const sectionTitle = subSlug
    ? (selected.children?.find((c) => c.slug === subSlug)?.name ?? selected.name)
    : brand
      ? `${brand} · ${selected.name}`
      : selected.name;
  const categoryOptions = tree.data.map((c) => ({ label: c.name, value: c.slug }));

  const pickCategory = (slug: string) => {
    setPickedSlug(slug);
    setSection("");
  };
  const railEntry = (key: string, node: React.ReactNode) => (
    <View key={key || "all"} onLayout={(e) => itemY.current.set(key, e.nativeEvent.layout.y)}>
      {node}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchWrap}>
        <SearchBar onPressFake={() => router.push({ pathname: "/products", params: { focus: "1" } })} placeholder="Search cakes, bread, sweets…" />
        <Pressable
          onPress={() => setPickerOpen(true)}
          accessibilityLabel={`Category: ${selected.name}. Change category`}
          style={({ hovered }: HoverState) => [styles.switcher, hovered && { backgroundColor: colors.primaryDark }]}
        >
          <Ionicons name="grid-outline" size={16} color={colors.cream} />
          <AppText variant="smallBold" color={colors.textInverse} numberOfLines={1} style={{ flexShrink: 1 }}>
            {selected.name}
          </AppText>
          <Ionicons name="chevron-down" size={16} color={colors.cream} />
        </Pressable>
      </View>

      <View style={styles.panes}>
        {/* Side rail */}
        <ScrollView
          ref={railRef}
          style={[styles.rail, { width: railWidth }]}
          contentContainerStyle={{ paddingVertical: spacing.sm, gap: spacing.xs }}
          showsVerticalScrollIndicator={SHOW_SCROLLBAR}
          decelerationRate="normal"
          nestedScrollEnabled
        >
          {railEntry(
            "",
            <CategoryRailItem category={selected} label={`All ${selected.name}`} active={activeSection === ""} large={isTablet} onPress={() => setSection("")} />
          )}
          {hasChildren
            ? selected.children!.map((c) =>
                railEntry(
                  `sub:${c.slug}`,
                  <CategoryRailItem category={c} label={c.name} active={subSlug === c.slug} large={isTablet} onPress={() => setSection(`sub:${c.slug}`)} />
                )
              )
            : brands.map((b) =>
                railEntry(
                  `brand:${b.name}`,
                  <RailItem cover={b.image} label={b.name} active={brand === b.name} large={isTablet} onPress={() => setSection(`brand:${b.name}`)} />
                )
              )}
        </ScrollView>

        {/* Products */}
        <FlatList
          key={selected._id}
          style={{ flex: 1 }}
          data={items}
          keyExtractor={(p) => p._id}
          contentContainerStyle={{ padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xxxl, flexGrow: 1, width: "100%", maxWidth: layout.readableWidth }}
          showsVerticalScrollIndicator={SHOW_SCROLLBAR}
          refreshing={products.isRefetching && !products.isFetchingNextPage}
          onRefresh={products.refetch}
          onEndReached={() => products.hasNextPage && !products.isFetchingNextPage && products.fetchNextPage()}
          onEndReachedThreshold={0.4}
          ListHeaderComponent={
            <View style={{ gap: spacing.md, marginBottom: spacing.xs }}>
              <Pressable
                onPress={() => setSortOpen(true)}
                accessibilityLabel="Sort products"
                style={({ hovered }: HoverState) => [styles.sortBtn, hovered && { borderColor: colors.primary }]}
              >
                <Ionicons name="swap-vertical" size={18} color={colors.primary} />
                <AppText variant="bodyBold" numberOfLines={1}>
                  {sort === "popular" ? "Sort" : sortLabel}
                </AppText>
              </Pressable>

              <View>
                <AppText variant="h2" numberOfLines={2}>
                  {sectionTitle}
                </AppText>
                <AppText variant="caption" color={colors.textMuted}>
                  {products.isLoading ? " " : `${total} item${total === 1 ? "" : "s"}`}
                </AppText>
              </View>

              <View style={styles.filters}>
                <Chip label="On sale" icon="pricetag-outline" selected={onSale} onPress={() => setOnSale((v) => !v)} />
                <Chip label="In stock" icon="checkmark-circle-outline" selected={inStock} onPress={() => setInStock((v) => !v)} />
              </View>

            </View>
          }
          renderItem={({ item }) => <ProductCard product={item} variant="row" />}
          ListEmptyComponent={
            products.isLoading ? (
              <ListSkeleton rows={4} />
            ) : products.error ? (
              <ErrorView error={products.error} onRetry={products.refetch} />
            ) : (
              <EmptyState
                compact
                icon="basket-outline"
                title="Nothing here yet"
                message={onSale || inStock ? "Try removing a filter." : "Products in this category will appear here."}
              />
            )
          }
          ListFooterComponent={products.isFetchingNextPage ? <ActivityIndicator color={colors.primary} style={{ margin: spacing.lg }} /> : undefined}
        />
      </View>

      <SelectSheet
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Choose a category"
        options={categoryOptions}
        value={selected.slug}
        onSelect={pickCategory}
      />
      <SelectSheet visible={sortOpen} onClose={() => setSortOpen(false)} title="Sort by" options={PRODUCT_SORTS} value={sort} onSelect={setSort} />
    </View>
  );
}

type RailProps = { label: string; active: boolean; large: boolean; onPress: () => void };

/* Rail entry pictured by a category's own image or its top product */
function CategoryRailItem({ category, ...rest }: RailProps & { category: Category }) {
  const cover = useCategoryCover(category);
  return <RailItem cover={cover} {...rest} />;
}

function RailItem({ cover, label, active, large, onPress }: RailProps & { cover?: string }) {
  const size = large ? 68 : 58;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
      style={({ pressed, hovered }: HoverState) => [
        styles.railItem,
        active && styles.railActive,
        !active && (pressed || hovered) && { backgroundColor: colors.surfaceMuted },
      ]}
    >
      {active && <View style={styles.railIndicator} />}
      <View style={[styles.thumb, { width: size, height: size, borderRadius: size / 2 }, active && styles.thumbActive, active && shadow(1)]}>
        {cover ? (
          <AppImage uri={cover} style={{ width: size, height: size }} contentFit="cover" />
        ) : (
          <Ionicons name="basket-outline" size={size * 0.4} color={colors.primary} />
        )}
      </View>
      <AppText
        variant="caption"
        align="center"
        numberOfLines={2}
        style={{ color: active ? colors.textInverse : colors.textSecondary, fontWeight: active ? "800" : "500", fontSize: 12, lineHeight: 15 }}
      >
        {label}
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
    flexGrow: 0,
    backgroundColor: colors.surface,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: colors.border,
  },
  railItem: { alignItems: "center", gap: spacing.xs + 2, paddingVertical: spacing.md, paddingHorizontal: spacing.xs },
  railActive: { backgroundColor: colors.primary },
  railIndicator: {
    position: "absolute",
    right: 0,
    top: spacing.sm,
    bottom: spacing.sm,
    width: 4,
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
    backgroundColor: colors.accent,
  },
  thumb: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: colors.surfaceMuted,
    borderWidth: 2,
    borderColor: colors.surface,
    boxShadow: `0 0 0 1px ${colors.border}`,
  },
  thumbActive: { borderColor: colors.primary, boxShadow: `0 0 0 2px ${colors.cream}` },
  sortBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    height: 44,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  filters: { flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" },
  switcher: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: spacing.xs + 2,
    maxWidth: "100%",
    height: 34,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
});
