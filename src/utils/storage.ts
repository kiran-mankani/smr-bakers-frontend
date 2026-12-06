import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

/* Encrypted key-value storage (Android Keystore / iOS Keychain).
   Falls back to localStorage on web, where SecureStore isn't available. */

const isWeb = Platform.OS === "web";

export const secureStorage = {
  async get(key: string): Promise<string | null> {
    try {
      if (isWeb) return globalThis.localStorage?.getItem(key) ?? null;
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  async set(key: string, value: string): Promise<void> {
    try {
      if (isWeb) globalThis.localStorage?.setItem(key, value);
      else await SecureStore.setItemAsync(key, value);
    } catch {
      /* storage full / unavailable — session simply won't persist */
    }
  },
  async remove(key: string): Promise<void> {
    try {
      if (isWeb) globalThis.localStorage?.removeItem(key);
      else await SecureStore.deleteItemAsync(key);
    } catch {
      /* ignore */
    }
  },
};

export const STORAGE_KEYS = {
  session: "mart.session",
  pushToken: "mart.pushToken",
} as const;
