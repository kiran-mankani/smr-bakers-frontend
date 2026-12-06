import { Stack } from "expo-router";
import { stackScreenOptions } from "@/components/common/navigation";

export default function AdminLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="order/[id]" options={{ title: "Order" }} />
      <Stack.Screen name="product/edit" options={{ title: "Product" }} />
      <Stack.Screen name="categories" options={{ title: "Categories" }} />
      <Stack.Screen name="category/edit" options={{ title: "Category" }} />
      <Stack.Screen name="coupons" options={{ title: "Coupons" }} />
      <Stack.Screen name="coupon/edit" options={{ title: "Coupon" }} />
      <Stack.Screen name="customers" options={{ title: "Customers" }} />
      <Stack.Screen name="customer/[id]" options={{ title: "Customer" }} />
      <Stack.Screen name="inventory" options={{ title: "Inventory" }} />
      <Stack.Screen name="reviews" options={{ title: "Reviews" }} />
      <Stack.Screen name="broadcast" options={{ title: "Send notification" }} />
    </Stack>
  );
}
