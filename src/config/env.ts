import { Platform } from "react-native";
import Constants from "expo-constants";

/* =====================================================================
   Runtime configuration. EXPO_PUBLIC_* variables are inlined at build
   time — set them in .env (local) or eas.json (cloud builds).
   ===================================================================== */

const API_PORT = 5000;
const DEFAULT_API_URL = `http://10.0.2.2:${API_PORT}`; // Android emulator → host machine

/* In development the backend runs on the same PC as the Expo dev server,
   so reuse whatever host the app was loaded from — no hard-coded LAN IP
   that breaks every time the router hands out a new address. */
const detectDevHost = (): string | null => {
  if (Platform.OS === "web") {
    return typeof window !== "undefined" ? window.location.hostname : null;
  }
  // e.g. "192.168.1.105:8081" — the PC's address as seen by the phone/emulator
  const hostUri = Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost;
  return hostUri ? hostUri.split(":")[0] : null;
};

const resolveApiUrl = (): string => {
  if (__DEV__) {
    const host = detectDevHost();
    if (host) return `http://${host}:${API_PORT}`;
  }
  return process.env.EXPO_PUBLIC_API_URL || DEFAULT_API_URL;
};

export const API_URL = resolveApiUrl().replace(/\/+$/, "");
export const API_BASE_URL = `${API_URL}/api/v1`;

/* The backend redirects the payment WebView here after JazzCash/Easypaisa */
export const PAYMENT_RESULT_PATH = "/payment/result";

export const REQUEST_TIMEOUT_MS = 20_000;

/* Google Sign-In. The WEB client ID is required on every platform (it is the
   ID-token audience the backend checks); the iOS client ID only for iOS builds.
   Leave empty to hide the "Continue with Google" button. */
export const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? "";
export const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? "";
export const GOOGLE_SIGN_IN_ENABLED = GOOGLE_WEB_CLIENT_ID.length > 0;
