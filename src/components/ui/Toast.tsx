import { useEffect, useState } from "react";
import { Animated, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { create } from "zustand";
import { colors, radius, shadow, spacing } from "@/theme";
import { AppText } from "./AppText";

/* Lightweight global toast: toast.success("Added to cart") from anywhere */

type Tone = "success" | "error" | "info";
interface ToastState {
  message: string | null;
  tone: Tone;
  key: number;
  show: (message: string, tone?: Tone) => void;
  hide: () => void;
}

const useToastStore = create<ToastState>((set) => ({
  message: null,
  tone: "info",
  key: 0,
  show: (message, tone = "info") => set((s) => ({ message, tone, key: s.key + 1 })),
  hide: () => set({ message: null }),
}));

export const toast = {
  success: (m: string) => useToastStore.getState().show(m, "success"),
  error: (m: string) => useToastStore.getState().show(m, "error"),
  info: (m: string) => useToastStore.getState().show(m, "info"),
};

const TONES: Record<Tone, { bg: string; icon: keyof typeof Ionicons.glyphMap }> = {
  success: { bg: "#065F46", icon: "checkmark-circle" },
  error: { bg: "#991B1B", icon: "alert-circle" },
  info: { bg: "#1F2A5C", icon: "information-circle" },
};

export function ToastHost() {
  const { message, tone, key, hide } = useToastStore();
  const insets = useSafeAreaInsets();
  const [anim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!message) return;
    anim.setValue(0);
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, friction: 8 }).start();
    const t = setTimeout(() => {
      Animated.timing(anim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => hide());
    }, 2600);
    return () => clearTimeout(t);
  }, [key, message, anim, hide]);

  if (!message) return null;
  const t = TONES[tone];

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.toast,
        shadow(3),
        {
          backgroundColor: t.bg,
          bottom: insets.bottom + 80,
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }],
        },
      ]}
    >
      <Ionicons name={t.icon} size={20} color={colors.textInverse} />
      <AppText variant="bodyBold" color={colors.textInverse} style={{ flex: 1 }}>
        {message}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
  },
});
