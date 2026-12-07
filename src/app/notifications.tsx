import { useLayoutEffect } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from "react-native";
import { useNavigation } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AppText, EmptyState, ErrorView, ListSkeleton, confirm } from "@/components/ui";
import { flattenPages } from "@/features/catalog/hooks";
import { useDeleteNotification, useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from "@/features/notifications/hooks";
import { openNotificationTarget } from "@/features/notifications/push";
import { colors, radius, spacing, layout, pageContainer } from "@/theme";
import { timeAgo } from "@/utils/format";
import type { AppNotification, NotificationType } from "@/types/api";

const TYPE_ICON: Record<NotificationType, { icon: keyof typeof Ionicons.glyphMap; color: string; bg: string }> = {
  order: { icon: "receipt", color: colors.primary, bg: colors.primarySoft },
  payment: { icon: "card", color: colors.info, bg: colors.infoSoft },
  promotion: { icon: "pricetag", color: colors.accent, bg: colors.accentSoft },
  stock: { icon: "cube", color: colors.warning, bg: colors.warningSoft },
  account: { icon: "person", color: colors.purple, bg: colors.purpleSoft },
  system: { icon: "information-circle", color: colors.textSecondary, bg: colors.surfaceMuted },
};

export default function NotificationsScreen() {
  const navigation = useNavigation();
  const q = useNotifications();
  const { mutate: markRead } = useMarkNotificationRead();
  const { mutate: markAll } = useMarkAllNotificationsRead();
  const { mutate: remove } = useDeleteNotification();
  const unread = q.data?.pages[0]?.unreadCount ?? 0;

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: unread
        ? () => (
            <Pressable onPress={() => markAll()} hitSlop={10}>
              <AppText variant="smallBold" color={colors.primary}>
                Mark all read
              </AppText>
            </Pressable>
          )
        : undefined,
    });
  }, [navigation, unread, markAll]);

  if (q.isLoading) return <ListSkeleton />;
  if (q.error) return <ErrorView error={q.error} onRetry={q.refetch} />;

  const open = (n: AppNotification) => {
    if (!n.isRead) markRead(n._id);
    openNotificationTarget(n.data);
  };

  return (
    <FlatList
      data={flattenPages(q.data)}
      keyExtractor={(n) => n._id}
      contentContainerStyle={{ ...pageContainer(layout.readableWidth), flexGrow: 1, paddingVertical: spacing.sm }}
      refreshing={q.isRefetching && !q.isFetchingNextPage}
      onRefresh={q.refetch}
      onEndReached={() => q.hasNextPage && !q.isFetchingNextPage && q.fetchNextPage()}
      ListFooterComponent={q.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : undefined}
      ListEmptyComponent={<EmptyState icon="notifications-outline" title="No notifications" message="Order updates and offers will appear here." />}
      renderItem={({ item: n }) => {
        const t = TYPE_ICON[n.type] ?? TYPE_ICON.system;
        return (
          <Pressable
            onPress={() => open(n)}
            onLongPress={() =>
              confirm({
                title: "Delete notification?",
                message: n.title,
                confirmText: "Delete",
                icon: "trash-outline",
                onConfirm: () => remove(n._id),
              })
            }
            style={({ pressed }) => [styles.row, !n.isRead && styles.unread, pressed && { opacity: 0.8 }]}
          >
            <View style={[styles.icon, { backgroundColor: t.bg }]}>
              <Ionicons name={t.icon} size={20} color={t.color} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.sm }}>
                <AppText variant="bodyBold" style={{ flex: 1 }} numberOfLines={1}>
                  {n.title}
                </AppText>
                <AppText variant="caption" color={colors.textMuted}>
                  {timeAgo(n.createdAt)}
                </AppText>
              </View>
              <AppText variant="small" muted>
                {n.body}
              </AppText>
            </View>
            {!n.isRead && <View style={styles.dot} />}
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing.md, padding: spacing.lg, alignItems: "flex-start" },
  unread: { backgroundColor: colors.primarySoft },
  icon: { width: 42, height: 42, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary, marginTop: 6 },
});
