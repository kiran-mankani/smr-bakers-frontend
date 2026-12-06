import { Stack } from "expo-router";
import { stackScreenOptions } from "@/components/common/navigation";
import { colors } from "@/theme";

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ ...stackScreenOptions, title: "", headerStyle: { backgroundColor: colors.background }, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="email-code" />
      <Stack.Screen name="staff-login" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="verify-otp" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="reset-password" />
    </Stack>
  );
}
