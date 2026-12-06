import { Platform } from "react-native";
import Constants, { ExecutionEnvironment } from "expo-constants";
import * as Device from "expo-device";
import { router } from "expo-router";
import { secureStorage, STORAGE_KEYS } from "@/utils/storage";
import { useAuthStore } from "@/store/authStore";
import { queryClient, queryKeys } from "@/api/queryClient";
import { accountApi } from "@/features/account/api";

/* =====================================================================
   Firebase Cloud Messaging via expo-notifications.
   getDevicePushTokenAsync() returns the native FCM token, which the
   backend's firebase-admin sends to directly.

   Expo Go (SDK 53+) throws as soon as expo-notifications is imported on
   Android, so the module is loaded lazily and only in real builds
   (development / preview / production). In Expo Go push is simply off;
   the in-app notification inbox still works.
   ===================================================================== */

type NotificationsModule = typeof import("expo-notifications");

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

let cached: NotificationsModule | null | undefined;

function getNotifications(): NotificationsModule | null {
  if (cached !== undefined) return cached;
  if (Platform.OS === "web" || isExpoGo) return (cached = null);
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    cached = require("expo-notifications") as NotificationsModule;
    cached.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  } catch {
    cached = null;
  }
  return cached;
}

export async function registerForPushNotifications(): Promise<string | null> {
  const Notifications = getNotifications();
  if (!Notifications || !Device.isDevice) return null;

  if (Platform.OS === "android") {
    // Android 13+: the permission prompt only appears once a channel exists
    await Notifications.setNotificationChannelAsync("default", {
      name: "Orders & offers",
      importance: Notifications.AndroidImportance.HIGH,
      lightColor: "#0F9D58",
    });
  }

  const current = await Notifications.getPermissionsAsync();
  let granted = current.granted;
  if (!granted && current.canAskAgain) granted = (await Notifications.requestPermissionsAsync()).granted;
  if (!granted) return null;

  try {
    const { data: token } = await Notifications.getDevicePushTokenAsync();
    if (typeof token !== "string") return null;
    await accountApi.registerDevice(token, Platform.OS === "ios" ? "ios" : "android");
    await secureStorage.set(STORAGE_KEYS.pushToken, token);
    return token;
  } catch (err) {
    // Usually: google-services.json not configured yet
    if (__DEV__) console.warn("Push registration skipped:", (err as Error).message);
    return null;
  }
}

/* Backend sends data like { orderId, screen: "order" } */
export function openNotificationTarget(data?: Record<string, unknown> | null) {
  if (!data) return;
  const isAdmin = useAuthStore.getState().user?.role === "admin";
  const orderId = typeof data.orderId === "string" ? data.orderId : undefined;
  const productId = typeof data.productId === "string" ? data.productId : undefined;

  if (orderId) router.push(isAdmin ? `/admin/order/${orderId}` : `/order/${orderId}`);
  else if (productId && !isAdmin) router.push(`/product/${productId}`);
  else if (isAdmin && data.screen === "inventory") router.push("/admin/inventory");
}

/* Mount once (root layout): handles taps and refreshes the inbox */
export function subscribeToNotifications() {
  const Notifications = getNotifications();
  if (!Notifications) return () => {};

  const received = Notifications.addNotificationReceivedListener(() => {
    queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
    queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
  });
  const tapped = Notifications.addNotificationResponseReceivedListener((response) => {
    openNotificationTarget(response.notification.request.content.data);
  });
  return () => {
    received.remove();
    tapped.remove();
  };
}
