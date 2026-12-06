import { useEffect } from "react";
import { LogBox, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { queryClient } from "@/api/queryClient";
import { useAuthStore } from "@/store/authStore";
import { bootstrapSession } from "@/features/auth/hooks";
import { subscribeToNotifications } from "@/features/notifications/push";
import { ConfirmHost, LoadingView, ToastHost } from "@/components/ui";
import { stackScreenOptions } from "@/components/common/navigation";
import { colors } from "@/theme";

/* Harmless react-native-web dev warning when a sideways list inside the page
   is swiped on a touch screen; scrolling still works ("scrolls anyway"). */
LogBox.ignoreLogs(["ScrollView doesn't take rejection well"]);

export default function RootLayout() {
  const status = useAuthStore((s) => s.status);
  const role = useAuthStore((s) => s.user?.role);

  useEffect(() => {
    bootstrapSession();
    return subscribeToNotifications();
  }, []);

  const isAuthed = status === "authenticated";
  const isAdmin = isAuthed && role === "admin";

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        {status === "loading" ? (
          <View style={{ flex: 1, backgroundColor: colors.background }}>
            <LoadingView />
          </View>
        ) : (
          <Stack screenOptions={stackScreenOptions}>
            {/* Customers and guests shop here; admins never see it */}
            <Stack.Protected guard={!isAdmin}>
              <Stack.Screen name="(customer)" options={{ headerShown: false }} />
            </Stack.Protected>

            <Stack.Protected guard={isAdmin}>
              <Stack.Screen name="admin" options={{ headerShown: false }} />
            </Stack.Protected>

            <Stack.Protected guard={!isAuthed}>
              <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            </Stack.Protected>

            {/* Shared by both roles */}
            <Stack.Protected guard={isAuthed}>
              <Stack.Screen name="notifications" options={{ title: "Notifications" }} />
              <Stack.Screen name="profile" options={{ title: "Edit profile" }} />
              <Stack.Screen name="change-password" options={{ title: "Change password" }} />
              <Stack.Screen name="delete-account" options={{ title: "Delete account" }} />
            </Stack.Protected>
          </Stack>
        )}
        <ConfirmHost />
        <ToastHost />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
