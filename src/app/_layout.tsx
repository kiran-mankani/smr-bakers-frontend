import { useEffect } from "react";
import { LogBox, Platform, View } from "react-native";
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

/* Web only: thin brand scrollbars (solid navy thumb on a cream track) instead of
   the browser's default grey ones. */
if (Platform.OS === "web" && typeof document !== "undefined" && !document.getElementById("smr-scrollbars")) {
  const style = document.createElement("style");
  style.id = "smr-scrollbars";
  style.textContent = `
    * { scrollbar-width: thin; scrollbar-color: ${colors.primary} ${colors.background}; }
    ::-webkit-scrollbar { width: 8px; height: 8px; }
    ::-webkit-scrollbar-track { background: ${colors.background}; }
    ::-webkit-scrollbar-thumb { background: ${colors.primary}; border-radius: 999px; border: 2px solid ${colors.background}; }
    ::-webkit-scrollbar-thumb:hover { background: ${colors.primaryDark}; }
    ::-webkit-scrollbar-button { display: none; height: 0; width: 0; }
  `;
  document.head.appendChild(style);
}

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
