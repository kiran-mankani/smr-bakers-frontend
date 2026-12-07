import { Tabs } from "expo-router";
import { tabBarOptions, tabIcon } from "@/components/common/navigation";
import { responsiveTabBar, useIsWide } from "@/components/common/SideTabBar";
import { MenuButton, MenuDrawer } from "@/components/common/MenuDrawer";
import { useDashboard } from "@/features/admin/hooks";
import { spacing } from "@/theme";

const TabBar = responsiveTabBar({
  title: "SMR Bakers",
  subtitle: "Admin panel",
  links: [{ label: "Categories", icon: "grid-outline", activeIcon: "grid", href: "/admin/categories", after: "products" }],
});

export default function AdminTabs() {
  const wide = useIsWide();
  const pending = useDashboard().data?.totals.orderCounts.pending ?? 0;
  return (
    <>
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        ...tabBarOptions,
        tabBarPosition: wide ? "left" : "bottom",
        // Hamburger menu on phones (wide screens already show the side bar)
        headerLeft: wide ? undefined : () => <MenuButton size={36} />,
        headerLeftContainerStyle: { paddingLeft: spacing.lg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Dashboard", headerShown: false, tabBarIcon: tabIcon("speedometer-outline", "speedometer") }} />
      <Tabs.Screen
        name="orders"
        options={{ title: "Orders", tabBarIcon: tabIcon("receipt-outline", "receipt"), tabBarBadge: pending > 0 ? pending : undefined }}
      />
      <Tabs.Screen name="products" options={{ title: "Products", tabBarIcon: tabIcon("cube-outline", "cube") }} />
      <Tabs.Screen name="more" options={{ title: "Manage", headerShown: false, tabBarIcon: tabIcon("apps-outline", "apps") }} />
    </Tabs>
    <MenuDrawer variant="admin" />
    </>
  );
}
