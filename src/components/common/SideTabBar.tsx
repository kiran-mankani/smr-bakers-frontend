import { useState, type ReactNode } from "react";
import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, usePathname, type Href } from "expo-router";
import { BottomTabBar, type BottomTabBarProps } from "expo-router/tabs";
import { AppText, confirm } from "@/components/ui";
import { useLogout } from "@/features/auth/hooks";
import { useIsAuthenticated } from "@/store/authStore";
import { colors, radius, shadow, spacing } from "@/theme";

/* =====================================================================
   Collapsible brand sidebar. Replaces the bottom tab bar on wide
   screens (web / tablets); phones keep the normal bottom tabs.
   ===================================================================== */

export const SIDEBAR_BREAKPOINT = 768;
export const useIsWide = () => useWindowDimensions().width >= SIDEBAR_BREAKPOINT;

const EXPANDED = 240;
/* Below this width the sidebar starts collapsed so the page keeps its room */
const AUTO_OPEN_WIDTH = 1100;
const COLLAPSED = 76;

type IconName = keyof typeof Ionicons.glyphMap;
/* Extra sidebar entries for screens that aren't tabs (e.g. admin Categories) */
type SideLink = {
  label: string;
  icon: IconName;
  activeIcon?: IconName;
  href: string;
  /* Tab route name to place this link under; omitted = after all tabs */
  after?: string;
};
type Brand = { title: string; subtitle: string; searchPath?: string; links?: SideLink[] };

/* Pass as `tabBar` on a <Tabs> navigator */
export const responsiveTabBar = (brand: Brand) =>
  function ResponsiveTabBar(props: BottomTabBarProps) {
    const wide = useIsWide();
    return wide ? <SideTabBar {...props} brand={brand} /> : <BottomTabBar {...props} />;
  };

function SideTabBar({ state, descriptors, emitter, navigateToTab, insets, brand }: BottomTabBarProps & { brand: Brand }) {
  const { width } = useWindowDimensions();
  const [open, setOpen] = useState(width >= AUTO_OPEN_WIDTH);
  const isAuthed = useIsAuthenticated();
  const logout = useLogout();
  const pathname = usePathname();

  const renderLink = (link: SideLink) => {
    const active = pathname.startsWith(link.href);
    return (
      <Row
        key={link.href}
        open={open}
        active={active}
        label={link.label}
        onPress={() => router.navigate(link.href as Href)}
        icon={<Ionicons name={active ? (link.activeIcon ?? link.icon) : link.icon} size={20} color={active ? colors.textInverse : colors.textSecondary} />}
      />
    );
  };

  const signOut = () =>
    confirm({
      title: "Sign out?",
      message: "You can sign back in any time.",
      confirmText: "Sign out",
      icon: "log-out-outline",
      onConfirm: () => logout.mutate({ allDevices: false }),
    });

  return (
    <View style={{ paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.md, paddingLeft: spacing.md, paddingRight: spacing.sm, backgroundColor: colors.background, zIndex: 10 }}>
      <View style={[styles.card, shadow(2), { width: open ? EXPANDED : COLLAPSED }]}>
        {/* Brand header */}
        <View style={[styles.header, !open && { justifyContent: "center" }]}>
          <View style={styles.logo}>
            <AppText variant="smallBold" color={colors.cream} style={{ letterSpacing: 0.5 }}>
              SMR
            </AppText>
          </View>
          {open && (
            <View style={{ flex: 1 }}>
              <AppText variant="bodyBold" numberOfLines={1}>
                {brand.title}
              </AppText>
              <AppText variant="caption" color={colors.textSecondary} numberOfLines={1}>
                {brand.subtitle}
              </AppText>
            </View>
          )}
          <Pressable
            onPress={() => setOpen((o) => !o)}
            accessibilityLabel={open ? "Collapse sidebar" : "Expand sidebar"}
            style={styles.toggle}
          >
            <Ionicons name={open ? "chevron-back" : "chevron-forward"} size={14} color={colors.cream} />
          </Pressable>
        </View>

        {/* Search */}
        {brand.searchPath && (
          <Row
            open={open}
            icon={<Ionicons name="search-outline" size={20} color={colors.textSecondary} />}
            label="Search…"
            muted
            style={styles.search}
            onPress={() => router.push({ pathname: brand.searchPath as never, params: { focus: "1" } })}
          />
        )}

        {/* Nav items */}
        <View style={{ gap: spacing.xs, flex: 1 }}>
          {state.routes.map((route, index) => {
            const options = descriptors[route.key].options;
            if ((options as { href?: unknown }).href === null) return null;
            const focused = state.index === index;
            const label = typeof options.tabBarLabel === "string" ? options.tabBarLabel : (options.title ?? route.name);
            const color = focused ? colors.textInverse : colors.textSecondary;

            const onPress = () => {
              const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigateToTab(route.key);
            };

            return [
              <Row
                key={route.key}
                open={open}
                active={focused}
                label={label}
                badge={options.tabBarBadge}
                onPress={onPress}
                icon={options.tabBarIcon?.({ focused, color, size: 20 })}
              />,
              ...(brand.links?.filter((l) => l.after === route.name).map(renderLink) ?? []),
            ];
          })}
          {brand.links?.filter((l) => !l.after).map(renderLink)}
        </View>

        {/* Footer */}
        <View style={styles.divider} />
        {isAuthed ? (
          <Row open={open} icon={<Ionicons name="log-out-outline" size={20} color={colors.danger} />} label="Logout" danger onPress={signOut} />
        ) : (
          <Row open={open} icon={<Ionicons name="log-in-outline" size={20} color={colors.primary} />} label="Sign in" onPress={() => router.push("/login")} />
        )}
      </View>
    </View>
  );
}

function Row({
  open,
  icon,
  label,
  active,
  muted,
  danger,
  badge,
  style,
  onPress,
}: {
  open: boolean;
  icon: ReactNode;
  label: string;
  active?: boolean;
  muted?: boolean;
  danger?: boolean;
  badge?: string | number;
  style?: object;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!active }}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
        styles.row,
        !open && styles.rowCollapsed,
        style,
        !active && (pressed || hovered) && { backgroundColor: colors.surfaceMuted },
        active && styles.rowActive,
      ]}
    >
      <View>
        {icon}
        {!open && badge != null && <View style={styles.dot} />}
      </View>
      {open && (
        <AppText
          variant="smallBold"
          numberOfLines={1}
          style={{ flex: 1, fontWeight: active ? "700" : "600" }}
          color={active ? colors.textInverse : danger ? colors.danger : muted ? colors.textMuted : colors.text}
        >
          {label}
        </AppText>
      )}
      {open && badge != null && (
        <View style={styles.badge}>
          <AppText variant="caption" color={colors.textInverse} style={{ fontWeight: "700" }}>
            {badge}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },
  header: { flexDirection: "row", alignItems: "center", gap: spacing.sm, paddingBottom: spacing.md },
  logo: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
  toggle: {
    position: "absolute",
    right: -spacing.md - 11,
    top: 9,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.surface,
  },
  search: { backgroundColor: colors.surfaceMuted, marginBottom: spacing.sm },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    height: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
  },
  rowCollapsed: { justifyContent: "center", paddingHorizontal: 0 },
  rowActive: { backgroundColor: colors.primary },
  badge: {
    minWidth: 22,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    position: "absolute",
    top: -2,
    right: -4,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.accent,
    borderWidth: 1.5,
    borderColor: colors.surface,
  },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginVertical: spacing.sm },
});
