import { ScrollView, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { MenuButton } from "@/components/common/MenuDrawer";
import { useIsWide } from "@/components/common/SideTabBar";
import { AppText, Card, Divider, ListItem } from "@/components/ui";
import { ProfileHeader, SessionMenu } from "@/features/account/components/AccountMenu";
import { useDashboard } from "@/features/admin/hooks";
import { colors, spacing, layout, pageContainer } from "@/theme";

export default function AdminMoreScreen() {
  const totals = useDashboard().data?.totals;
  const wide = useIsWide();
  const stockAlerts = (totals?.lowStockProducts ?? 0) + (totals?.outOfStockProducts ?? 0);

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ ...pageContainer(layout.readableWidth), padding: spacing.lg, gap: spacing.lg }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
          {!wide && <MenuButton />}
          <AppText variant="h1">Manage store</AppText>
        </View>
        <Card>
          <ProfileHeader />
        </Card>

        <Card padded={false} style={{ overflow: "hidden" }}>
          <ListItem icon="grid-outline" title="Categories" subtitle="Organise your catalogue" onPress={() => router.push("/admin/categories")} />
          <Divider />
          <ListItem
            icon="layers-outline"
            iconColor={colors.warning}
            iconBackground={colors.warningSoft}
            title="Inventory"
            subtitle={stockAlerts ? `${stockAlerts} products need restocking` : "Stock levels & history"}
            onPress={() => router.push("/admin/inventory")}
          />
          <Divider />
          <ListItem icon="pricetags-outline" iconColor={colors.accent} iconBackground={colors.accentSoft} title="Coupons" subtitle="Discount codes" onPress={() => router.push("/admin/coupons")} />
          <Divider />
          <ListItem
            icon="people-outline"
            iconColor={colors.purple}
            iconBackground={colors.purpleSoft}
            title="Customers"
            subtitle={totals ? `${totals.customers} registered` : undefined}
            onPress={() => router.push("/admin/customers")}
          />
          <Divider />
          <ListItem icon="star-outline" iconColor={colors.star} iconBackground={colors.warningSoft} title="Reviews" subtitle="Moderate product reviews" onPress={() => router.push("/admin/reviews")} />
          <Divider />
          <ListItem icon="megaphone-outline" iconColor={colors.info} iconBackground={colors.infoSoft} title="Send notification" subtitle="Push an offer or announcement" onPress={() => router.push("/admin/broadcast")} />
          <Divider />
          <ListItem icon="notifications-outline" title="My notifications" onPress={() => router.push("/notifications")} />
        </Card>

        <SessionMenu />
      </ScrollView>
    </SafeAreaView>
  );
}
