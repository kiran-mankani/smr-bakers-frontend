import { useState } from "react";
import { Linking, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { AppText, Avatar, Badge, Banner, Button, Card, Divider, ErrorView, LoadingView, PromptSheet, Row, Screen, confirm } from "@/components/ui";
import { StatCard } from "@/features/admin/components/StatCard";
import { useAdminUser, useBlockUser } from "@/features/admin/hooks";
import { colors, spacing } from "@/theme";
import { formatCompactPrice, formatDate, formatDateTime } from "@/utils/format";

export default function CustomerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: user, isLoading, error, refetch, isRefetching } = useAdminUser(id);
  const block = useBlockUser(id);
  const [blockOpen, setBlockOpen] = useState(false);

  if (isLoading) return <LoadingView />;
  if (error || !user) return <ErrorView error={error} onRetry={refetch} />;

  const stats = user.stats;

  return (
    <Screen scroll refreshing={isRefetching} onRefresh={refetch} contentStyle={{ gap: spacing.md }}>
      <Card style={{ alignItems: "center", gap: spacing.xs }}>
        <Avatar uri={user.profile?.profileImage} name={user.name} size={80} />
        <AppText variant="h2" style={{ marginTop: spacing.sm }}>
          {user.name}
        </AppText>
        <AppText muted>{user.email}</AppText>
        <View style={{ flexDirection: "row", gap: spacing.sm, marginTop: spacing.xs }}>
          <Badge
            label={user.isActive ? "Active" : "Blocked"}
            color={user.isActive ? colors.success : colors.danger}
            background={user.isActive ? colors.successSoft : colors.dangerSoft}
          />
          {!user.isVerified && <Badge label="Email unverified" color={colors.warning} background={colors.warningSoft} />}
        </View>
      </Card>

      {!user.isActive && !!user.blockedReason && <Banner tone="danger" title="Blocked" message={user.blockedReason} />}

      {stats && (
        <View style={{ flexDirection: "row", gap: spacing.md, flexWrap: "wrap" }}>
          <StatCard icon="receipt-outline" label="Orders" value={String(stats.orders)} sub={`${stats.cancelled} cancelled`} />
          <StatCard
            icon="wallet-outline"
            label="Total spent"
            value={formatCompactPrice(stats.totalSpent)}
            sub={stats.lastOrderAt ? `Last order ${formatDate(stats.lastOrderAt)}` : "No orders yet"}
            color={colors.info}
            background={colors.infoSoft}
          />
        </View>
      )}

      <Card>
        <Row label="Phone" value={user.phone || "—"} />
        <Row label="Joined" value={formatDate(user.createdAt)} />
        <Row label="Last login" value={user.lastLoginAt ? formatDateTime(user.lastLoginAt) : "—"} />
        {!!user.phone && (
          <Button title="Call customer" icon="call" variant="secondary" size="sm" onPress={() => Linking.openURL(`tel:${user.phone}`)} style={{ marginTop: spacing.md }} />
        )}
      </Card>

      {user.addresses?.length > 0 && (
        <Card>
          <AppText variant="h3" style={{ marginBottom: spacing.sm }}>
            Addresses
          </AppText>
          {user.addresses.map((a, i) => (
            <View key={a._id}>
              {i > 0 && <Divider />}
              <View style={{ paddingVertical: spacing.sm }}>
                <AppText variant="bodyBold">
                  {a.label}
                  {a.isDefault ? " · Default" : ""}
                </AppText>
                <AppText variant="small" muted>
                  {[a.addressLine, a.area, a.city].filter(Boolean).join(", ")}
                </AppText>
              </View>
            </View>
          ))}
        </Card>
      )}


      {user.role !== "admin" &&
        (user.isActive ? (
          <Button title="Block customer" variant="danger" icon="ban" onPress={() => setBlockOpen(true)} />
        ) : (
          <Button
            title="Unblock customer"
            variant="secondary"
            icon="lock-open-outline"
            loading={block.isPending}
            onPress={() =>
              confirm({
                title: "Unblock customer?",
                message: "They'll be able to sign in and order again.",
                confirmText: "Unblock",
                destructive: false,
                icon: "lock-open-outline",
                onConfirm: () => block.mutate({ blocked: false }),
              })
            }
          />
        ))}

      <PromptSheet
        visible={blockOpen}
        onClose={() => setBlockOpen(false)}
        title="Block customer"
        message="They'll be signed out everywhere and can't place orders."
        placeholder="Reason (e.g. repeated fake COD orders)"
        confirmLabel="Block"
        destructive
        loading={block.isPending}
        onSubmit={(reason) => block.mutate({ blocked: true, reason }, { onSuccess: () => setBlockOpen(false) })}
      />
    </Screen>
  );
}
