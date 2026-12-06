import { ScrollView, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";
import { AppText, Card, Divider, ListItem } from "@/components/ui";
import { MenuButton } from "@/components/common/MenuDrawer";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import { SignInPrompt } from "@/components/common/SignInPrompt";
import { ProfileHeader, SessionMenu } from "@/features/account/components/AccountMenu";
import { useWishlist } from "@/features/cart/hooks";
import { useUnreadCount } from "@/features/notifications/hooks";
import { useCurrentUser, useIsAuthenticated } from "@/store/authStore";
import { colors, spacing, layout, pageContainer } from "@/theme";

export default function AccountScreen() {
  const isAuthed = useIsAuthenticated();
  const user = useCurrentUser();
  const wishlist = useWishlist();
  const unread = useUnreadCount();
  const { isTablet } = useBreakpoint();

  if (!isAuthed) {
    return (
      <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: colors.background }}>
        <SignInPrompt />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ ...pageContainer(layout.readableWidth), padding: spacing.lg, gap: spacing.lg }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
          {!isTablet && <MenuButton />}
          <AppText variant="h1">Account</AppText>
        </View>
        <Card>
          <ProfileHeader />
        </Card>

        <Card padded={false} style={{ overflow: "hidden" }}>
          <ListItem icon="receipt-outline" title="My orders" subtitle="Track, cancel or reorder" onPress={() => router.navigate("/orders")} />
          <Divider />
          <ListItem
            icon="heart-outline"
            iconColor={colors.danger}
            iconBackground={colors.dangerSoft}
            title="Wishlist"
            subtitle={wishlist.data ? `${wishlist.data.count} saved item${wishlist.data.count === 1 ? "" : "s"}` : undefined}
            onPress={() => router.push("/wishlist")}
          />
          <Divider />
          <ListItem
            icon="location-outline"
            iconColor={colors.info}
            iconBackground={colors.infoSoft}
            title="Saved addresses"
            subtitle={`${user?.addresses?.length ?? 0} saved`}
            onPress={() => router.push("/addresses")}
          />
          <Divider />
          <ListItem
            icon="notifications-outline"
            iconColor={colors.accent}
            iconBackground={colors.accentSoft}
            title="Notifications"
            subtitle={unread ? `${unread} unread` : "You're all caught up"}
            onPress={() => router.push("/notifications")}
          />
        </Card>

        <SessionMenu allowDelete />

        <View style={{ alignItems: "center", marginTop: spacing.sm }}>
          <AppText variant="caption" color={colors.textMuted}>
            Version {Constants.expoConfig?.version ?? "1.0.0"}
          </AppText>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
