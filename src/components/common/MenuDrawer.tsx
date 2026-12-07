import { useEffect, useState } from "react";
import { Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, usePathname, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { create } from "zustand";
import { AppText, confirm } from "@/components/ui";
import { BrandMark } from "@/components/common/BrandMark";
import { useLogout } from "@/features/auth/hooks";
import { useDashboard } from "@/features/admin/hooks";
import { useCartCount, useWishlist } from "@/features/cart/hooks";
import { useUnreadCount } from "@/features/notifications/hooks";
import { useIsAuthenticated } from "@/store/authStore";
import { SHOW_SCROLLBAR } from "@/hooks/useProductGrid";
import { colors, radius, spacing } from "@/theme";

/* =====================================================================
   Hamburger menu + slide-in sidebar (customer and admin sides).
   <MenuButton /> goes in a header; <MenuDrawer /> is mounted once
   per area (variant="admin" in the admin panel).
   It only navigates to existing screens — no new behaviour.
   ===================================================================== */

type IconName = keyof typeof Ionicons.glyphMap;
type HoverState = { pressed: boolean; hovered?: boolean };

const useMenuStore = create<{ open: boolean; setOpen: (open: boolean) => void }>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));

export function MenuButton({ size = 40 }: { size?: number }) {
  const setOpen = useMenuStore((s) => s.setOpen);
  return (
    <Pressable
      onPress={() => setOpen(true)}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel="Open menu"
      style={({ pressed, hovered }: HoverState) => [
        styles.menuBtn,
        { width: size, height: size },
        hovered && { backgroundColor: colors.surfaceMuted },
        pressed && { opacity: 0.7 },
      ]}
    >
      <Ionicons name="menu" size={size * 0.6} color={colors.text} />
    </Pressable>
  );
}

export function MenuDrawer({ variant = "customer" }: { variant?: "customer" | "admin" }) {
  const open = useMenuStore((s) => s.open);
  const setOpen = useMenuStore((s) => s.setOpen);
  const { width: screenWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const width = Math.min(320, Math.round(screenWidth * 0.85));

  // Keep the modal mounted while the closing animation runs
  // (opening is set during render, not in an effect)
  const [visible, setVisible] = useState(open);
  if (open && !visible) setVisible(true);
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: open ? 1 : 0,
      duration: open ? 240 : 200,
      easing: open ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished && !open) setVisible(false);
    });
  }, [open, progress]);

  const close = () => setOpen(false);
  const go = (href: Href) => {
    close();
    router.navigate(href);
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={close} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: progress }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Close menu" />
      </Animated.View>

      <Animated.View
        style={[
          styles.panel,
          { width, paddingBottom: insets.bottom + spacing.md },
          { transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [-width - 20, 0] }) }] },
        ]}
      >
        {variant === "admin" ? <AdminDrawerContent go={go} close={close} /> : <DrawerContent go={go} close={close} />}
      </Animated.View>
    </Modal>
  );
}

function DrawerContent({ go, close }: { go: (href: Href) => void; close: () => void }) {
  const isAuthed = useIsAuthenticated();
  const cartCount = useCartCount();
  const unread = useUnreadCount();
  const wishlist = useWishlist();
  const logout = useLogout();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const at = (path: string) => (path === "/" ? pathname === "/" : pathname.startsWith(path));

  const signOut = () => {
    close();
    confirm({
      title: "Sign out?",
      message: "You can sign back in any time.",
      confirmText: "Sign out",
      icon: "log-out-outline",
      onConfirm: () => logout.mutate({ allDevices: false }),
    });
  };

  return (
    <>
      {/* Navy header with the brand */}
      <View style={[styles.hero, { paddingTop: insets.top + spacing.lg }]}>
        <View style={styles.head}>
          <BrandMark size={40} inverse />
          <Pressable onPress={close} hitSlop={8} style={styles.closeBtn} accessibilityLabel="Close menu">
            <Ionicons name="close" size={20} color={colors.textInverse} />
          </Pressable>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: spacing.lg }} showsVerticalScrollIndicator={SHOW_SCROLLBAR}>
        {/* Main links */}
        <View style={styles.section}>
          <Item icon="home-outline" label="Home" active={at("/")} onPress={() => go("/")} />
          <Item icon="grid-outline" label="Categories" active={at("/categories")} onPress={() => go("/categories")} />
          <Item icon="search-outline" label="Search products" onPress={() => go({ pathname: "/products", params: { focus: "1" } })} />
          <Item icon="cart-outline" label="My cart" active={at("/cart")} badge={cartCount} onPress={() => go("/cart")} />
          <Item icon="receipt-outline" label="My orders" active={at("/orders")} onPress={() => go("/orders")} />
          {isAuthed && (
            <>
              <Item icon="heart-outline" label="Wishlist" active={at("/wishlist")} badge={wishlist.data?.count} onPress={() => go("/wishlist")} />
              <Item icon="location-outline" label="Saved addresses" active={at("/addresses")} onPress={() => go("/addresses")} />
              <Item icon="notifications-outline" label="Notifications" active={at("/notifications")} badge={unread} onPress={() => go("/notifications")} />
            </>
          )}
          <Item icon="person-outline" label="Account" active={at("/account")} onPress={() => go("/account")} />
        </View>

      </ScrollView>

      <View style={styles.footer}>
        {isAuthed ? (
          <Item icon="log-out-outline" label="Sign out" danger onPress={signOut} />
        ) : (
          <Item icon="log-in-outline" label="Sign in" onPress={() => go("/login")} />
        )}
      </View>
    </>
  );
}

function AdminDrawerContent({ go, close }: { go: (href: Href) => void; close: () => void }) {
  const totals = useDashboard().data?.totals;
  const unread = useUnreadCount();
  const logout = useLogout();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const at = (path: string) => (path === "/admin" ? pathname === "/admin" : pathname.startsWith(path));
  const stockAlerts = (totals?.lowStockProducts ?? 0) + (totals?.outOfStockProducts ?? 0);

  const signOut = () => {
    close();
    confirm({
      title: "Sign out?",
      message: "You can sign back in any time.",
      confirmText: "Sign out",
      icon: "log-out-outline",
      onConfirm: () => logout.mutate({ allDevices: false }),
    });
  };

  return (
    <>
      <View style={[styles.hero, { paddingTop: insets.top + spacing.lg }]}>
        <View style={styles.head}>
          <BrandMark size={40} inverse subtitle="Admin panel" />
          <Pressable onPress={close} hitSlop={8} style={styles.closeBtn} accessibilityLabel="Close menu">
            <Ionicons name="close" size={20} color={colors.textInverse} />
          </Pressable>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: spacing.lg }} showsVerticalScrollIndicator={SHOW_SCROLLBAR}>
        <View style={styles.section}>
          <Item icon="speedometer-outline" label="Dashboard" active={at("/admin")} onPress={() => go("/admin")} />
          <Item icon="receipt-outline" label="Orders" active={at("/admin/orders")} badge={totals?.orderCounts.pending} onPress={() => go("/admin/orders")} />
          <Item icon="cube-outline" label="Products" active={at("/admin/products")} onPress={() => go("/admin/products")} />
          <Item icon="grid-outline" label="Categories" active={at("/admin/categor")} onPress={() => go("/admin/categories")} />
        </View>
        <AppText variant="caption" color={colors.textMuted} style={styles.groupLabel}>
          MANAGE
        </AppText>
        <View style={styles.section}>
          <Item icon="layers-outline" label="Inventory" active={at("/admin/inventory")} badge={stockAlerts} onPress={() => go("/admin/inventory")} />
          <Item icon="pricetags-outline" label="Coupons" active={at("/admin/coupon")} onPress={() => go("/admin/coupons")} />
          <Item icon="people-outline" label="Customers" active={at("/admin/customer")} onPress={() => go("/admin/customers")} />
          <Item icon="star-outline" label="Reviews" active={at("/admin/reviews")} onPress={() => go("/admin/reviews")} />
          <Item icon="megaphone-outline" label="Send notification" active={at("/admin/broadcast")} onPress={() => go("/admin/broadcast")} />
          <Item icon="notifications-outline" label="My notifications" active={at("/notifications")} badge={unread} onPress={() => go("/notifications")} />
          <Item icon="apps-outline" label="More settings" active={at("/admin/more")} onPress={() => go("/admin/more")} />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Item icon="log-out-outline" label="Sign out" danger onPress={signOut} />
      </View>
    </>
  );
}

function Item({
  icon,
  label,
  badge,
  danger,
  active,
  onPress,
}: {
  icon: IconName;
  label: string;
  badge?: number;
  danger?: boolean;
  active?: boolean;
  onPress: () => void;
}) {
  const fg = active ? colors.textInverse : danger ? colors.danger : colors.text;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      style={({ pressed, hovered }: HoverState) => [
        styles.item,
        !active && (pressed || hovered) && { backgroundColor: colors.primarySoft },
        active && styles.itemActive,
      ]}
    >
      <Ionicons name={icon} size={20} color={active ? colors.cream : danger ? colors.danger : colors.primary} />
      <AppText variant="bodyBold" color={fg} style={{ flex: 1 }} numberOfLines={1}>
        {label}
      </AppText>
      {!!badge && badge > 0 && (
        <View style={styles.badge}>
          <AppText variant="caption" color={colors.textInverse} style={{ fontWeight: "800" }}>
            {badge > 99 ? "99+" : badge}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  menuBtn: {
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backdrop: { backgroundColor: colors.overlay },
  panel: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.surface,
    borderTopRightRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    overflow: "hidden",
    boxShadow: "8px 0 32px rgba(20, 28, 64, 0.18)",
  },
  hero: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.lg,
    borderBottomWidth: 3,
    borderBottomColor: colors.accent,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xs,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  itemActive: { backgroundColor: colors.primary },
  section: {
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
  },
  groupLabel: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: 46,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
  },
  badge: {
    minWidth: 22,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  footer: {
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
