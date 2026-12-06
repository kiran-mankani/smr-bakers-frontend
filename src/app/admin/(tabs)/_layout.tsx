import { Tabs } from "expo-router";
import { tabBarOptions, tabIcon } from "@/components/common/navigation";
import { responsiveTabBar, useIsWide } from "@/components/common/SideTabBar";
import { useDashboard } from "@/features/admin/hooks";

const TabBar = responsiveTabBar({ title: "SMR Bakers", subtitle: "Admin panel" });

export default function AdminTabs() {
  const wide = useIsWide();
  const pending = useDashboard().data?.totals.orderCounts.pending ?? 0;
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ ...tabBarOptions, tabBarPosition: wide ? "left" : "bottom" }}>
      <Tabs.Screen name="index" options={{ title: "Dashboard", headerShown: false, tabBarIcon: tabIcon("speedometer-outline", "speedometer") }} />
      <Tabs.Screen
        name="orders"
        options={{ title: "Orders", tabBarIcon: tabIcon("receipt-outline", "receipt"), tabBarBadge: pending > 0 ? pending : undefined }}
      />
      <Tabs.Screen name="products" options={{ title: "Products", tabBarIcon: tabIcon("cube-outline", "cube") }} />
      <Tabs.Screen name="more" options={{ title: "Manage", headerShown: false, tabBarIcon: tabIcon("apps-outline", "apps") }} />
    </Tabs>
  );
}
