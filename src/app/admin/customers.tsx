import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AppText, Avatar, Badge, ChipGroup, EmptyState, ErrorView, ListSkeleton, SearchBar } from "@/components/ui";
import { useAdminUsers } from "@/features/admin/hooks";
import { flattenPages } from "@/features/catalog/hooks";
import { useDebounce } from "@/hooks/useDebounce";
import { colors, radius, spacing, layout, pageContainer } from "@/theme";
import { formatDate } from "@/utils/format";

const FILTERS = [
  { label: "All", value: "" },
  { label: "Active", value: "active" },
  { label: "Blocked", value: "blocked" },
];

export default function CustomersScreen() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const debounced = useDebounce(search.trim());
  const q = useAdminUsers({ search: debounced || undefined, status: status || undefined, role: "customer" });

  return (
    <View style={{ flex: 1 }}>
      <View style={{ backgroundColor: colors.surface }}>
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}>
          <SearchBar value={search} onChangeText={setSearch} placeholder="Name, email or phone" />
        </View>
        <ChipGroup options={FILTERS} value={status} onChange={setStatus} />
      </View>
      {q.error ? (
        <ErrorView error={q.error} onRetry={q.refetch} />
      ) : (
        <FlatList
          data={flattenPages(q.data)}
          keyExtractor={(u) => u._id}
          contentContainerStyle={{ ...pageContainer(layout.readableWidth), padding: spacing.lg, gap: spacing.sm, flexGrow: 1 }}
          refreshing={q.isRefetching && !q.isFetchingNextPage}
          onRefresh={q.refetch}
          onEndReached={() => q.hasNextPage && !q.isFetchingNextPage && q.fetchNextPage()}
          ListFooterComponent={q.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : undefined}
          ListEmptyComponent={q.isLoading ? <ListSkeleton /> : <EmptyState icon="people-outline" title="No customers found" />}
          renderItem={({ item: u }) => (
            <Pressable onPress={() => router.push(`/admin/customer/${u._id}`)} style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]}>
              <Avatar uri={u.profile?.profileImage} name={u.name} size={44} />
              <View style={{ flex: 1 }}>
                <AppText variant="bodyBold">{u.name}</AppText>
                <AppText variant="small" muted numberOfLines={1}>
                  {u.email}
                </AppText>
                {!!u.phone && (
                  <AppText variant="small" muted numberOfLines={1}>
                    {u.phone}
                  </AppText>
                )}
                <AppText variant="caption" color={colors.textMuted}>
                  Joined {formatDate(u.createdAt)}
                </AppText>
              </View>
              {!u.isActive ? (
                <Badge label="Blocked" color={colors.danger} background={colors.dangerSoft} />
              ) : !u.isVerified ? (
                <Badge label="Unverified" color={colors.warning} background={colors.warningSoft} />
              ) : null}
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.md, backgroundColor: colors.surface, borderRadius: radius.lg },
});
