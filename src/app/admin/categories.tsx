import { Pressable, SectionList, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AppImage, AppText, Badge, EmptyState, ErrorView, ListSkeleton } from "@/components/ui";
import { Fab } from "@/features/admin/components/StatCard";
import { useCategories } from "@/features/catalog/hooks";
import { colors, radius, spacing, layout, pageContainer } from "@/theme";
import type { Category } from "@/types/api";

export default function AdminCategoriesScreen() {
  const q = useCategories({ limit: 100 });
  if (q.isLoading) return <ListSkeleton />;
  if (q.error) return <ErrorView error={q.error} onRetry={q.refetch} />;

  const all = q.data?.items ?? [];
  const parentId = (c: Category) => (c.parent && typeof c.parent === "object" ? c.parent._id : c.parent);
  const roots = all.filter((c) => !c.parent);
  const sections = roots.map((r) => ({ root: r, data: all.filter((c) => parentId(c) === r._id) }));

  const open = (c?: Category) => router.push({ pathname: "/admin/category/edit", params: c ? { id: c._id } : {} });

  return (
    <View style={{ flex: 1 }}>
      <SectionList
        sections={sections}
        keyExtractor={(c) => c._id}
        contentContainerStyle={{ ...pageContainer(layout.readableWidth), padding: spacing.lg, paddingBottom: 100, flexGrow: 1 }}
        refreshing={q.isRefetching}
        onRefresh={q.refetch}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => <CategoryRow category={section.root} onPress={() => open(section.root)} />}
        renderItem={({ item }) => <CategoryRow category={item} child onPress={() => open(item)} />}
        ListEmptyComponent={<EmptyState icon="grid-outline" title="No categories" message="Create categories like Dairy, Bakery, Snacks." actionLabel="Add category" onAction={() => open()} />}
      />
      <Fab label="Add category" onPress={() => open()} />
    </View>
  );
}

function CategoryRow({ category, child, onPress }: { category: Category; child?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, child && styles.child, pressed && { opacity: 0.85 }]}>
      {child && <Ionicons name="return-down-forward" size={16} color={colors.textMuted} />}
      <AppImage uri={category.image} style={child ? styles.thumbSm : styles.thumb} icon="grid-outline" />
      <View style={{ flex: 1 }}>
        <AppText variant={child ? "body" : "bodyBold"}>{category.name}</AppText>
        <View style={{ flexDirection: "row", gap: spacing.xs, marginTop: 2 }}>
          {category.status === "inactive" && <Badge label="Hidden" color={colors.textSecondary} background={colors.surfaceMuted} />}
          {category.isFeatured && <Badge label="Featured" color={colors.accent} background={colors.accentSoft} />}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginTop: spacing.sm,
  },
  child: { marginLeft: spacing.xl, marginTop: spacing.xs, backgroundColor: colors.surface },
  thumb: { width: 48, height: 48, borderRadius: radius.md },
  thumbSm: { width: 36, height: 36, borderRadius: radius.sm },
});
