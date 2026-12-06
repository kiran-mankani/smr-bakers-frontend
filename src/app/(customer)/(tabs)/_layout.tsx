import { Tabs } from "expo-router";
import { tabBarOptions, tabIcon } from "@/components/common/navigation";
import { useCartCount } from "@/features/cart/hooks";

export default function CustomerTabs() {
  const cartCount = useCartCount();
  return (
    <Tabs screenOptions={tabBarOptions}>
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
  );
}
