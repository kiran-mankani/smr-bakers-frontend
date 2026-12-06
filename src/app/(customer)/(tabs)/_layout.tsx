import { Tabs } from "expo-router";
import { tabBarOptions, tabIcon } from "@/components/common/navigation";
import { responsiveTabBar, useIsWide } from "@/components/common/SideTabBar";
import { MenuButton, MenuDrawer } from "@/components/common/MenuDrawer";
import { spacing } from "@/theme";
import { useCartCount } from "@/features/cart/hooks";

const TabBar = responsiveTabBar({ title: "SMR Bakers", subtitle: "Bakers & Sweets", searchPath: "/products" });

export default function CustomerTabs() {
  const wide = useIsWide();
  const cartCount = useCartCount();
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
      <Tabs.Screen name="index" options={{ title: "Home", headerShown: false, tabBarIcon: tabIcon("home-outline", "home") }} />
      <Tabs.Screen name="categories" options={{ title: "Categories", tabBarIcon: tabIcon("grid-outline", "grid") }} />
      <Tabs.Screen
        name="cart"
        options={{
          title: "My cart",
          tabBarLabel: "Cart",
          tabBarIcon: tabIcon("cart-outline", "cart"),
          tabBarBadge: cartCount > 0 ? cartCount : undefined,
        }}
      />
      <Tabs.Screen name="orders" options={{ title: "My orders", tabBarLabel: "Orders", tabBarIcon: tabIcon("receipt-outline", "receipt") }} />
      <Tabs.Screen name="account" options={{ title: "Account", headerShown: false, tabBarIcon: tabIcon("person-outline", "person") }} />
    </Tabs>
    <MenuDrawer />
    </>
  );
}
