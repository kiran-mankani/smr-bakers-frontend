import { Stack } from "expo-router";
import { stackScreenOptions } from "@/components/common/navigation";

export default function CustomerLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="products" options={{ title: "Products" }} />
      <Stack.Screen name="product/[id]" options={{ title: "", headerTransparent: true }} />
      <Stack.Screen name="checkout" options={{ title: "Checkout" }} />
      <Stack.Screen name="payment" options={{ title: "Secure payment", gestureEnabled: false }} />
      <Stack.Screen name="order/[id]" options={{ title: "Order details" }} />
      <Stack.Screen name="wishlist" options={{ title: "My wishlist" }} />
      <Stack.Screen name="addresses/index" options={{ title: "My addresses" }} />
      <Stack.Screen name="addresses/edit" options={{ title: "Address" }} />
    </Stack>
  );
}
