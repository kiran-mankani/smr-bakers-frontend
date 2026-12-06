import type { ComponentProps } from "react";
import type { ColorValue } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Stack } from "expo-router";
import { colors } from "@/theme";

type IconName = keyof typeof Ionicons.glyphMap;
type StackOptions = NonNullable<ComponentProps<typeof Stack>["screenOptions"]>;

/* Native-stack header styling shared by every navigator */
export const stackScreenOptions: StackOptions = {
  headerStyle: { backgroundColor: colors.surface },
  headerTintColor: colors.text,
  headerTitleStyle: { fontWeight: "700", fontSize: 17 },
  headerShadowVisible: false,
  headerBackButtonDisplayMode: "minimal",
  contentStyle: { backgroundColor: colors.background },
  animation: "slide_from_right",
};

export const tabBarOptions = {
  tabBarActiveTintColor: colors.primary,
  tabBarInactiveTintColor: colors.textMuted,
  tabBarLabelStyle: { fontSize: 11, fontWeight: "600" as const },
  tabBarStyle: { borderTopColor: colors.border, backgroundColor: colors.surface },
  headerStyle: { backgroundColor: colors.surface },
  headerTitleStyle: { fontWeight: "700" as const, fontSize: 18 },
  headerShadowVisible: false,
  sceneStyle: { backgroundColor: colors.background },
};

/* Outline icon when idle, filled when focused */
export const tabIcon =
  (name: IconName, active: IconName) =>
  function TabIcon({ color, focused, size }: { color: ColorValue; focused: boolean; size: number }) {
    return <Ionicons name={focused ? active : name} size={size} color={color as string} />;
  };
