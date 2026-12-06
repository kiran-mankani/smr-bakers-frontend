import { router } from "expo-router";
import type { Ionicons } from "@expo/vector-icons";
import { EmptyState } from "@/components/ui";

/* Shown on customer screens that need an account (cart, orders, account) */
export function SignInPrompt({
  icon = "person-circle-outline",
  title = "Sign in to continue",
  message = "Create an account or sign in to shop, track orders and save your favourites.",
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  title?: string;
  message?: string;
}) {
  return <EmptyState icon={icon} title={title} message={message} actionLabel="Sign in" onAction={() => router.push("/login")} />;
}
