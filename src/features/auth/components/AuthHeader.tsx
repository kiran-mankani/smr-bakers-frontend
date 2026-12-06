import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppText } from "@/components/ui";
import { colors, radius, spacing } from "@/theme";

export function AuthHeader({
  icon = "basket",
  title,
  subtitle,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
}) {
  return (
    <View style={{ marginBottom: spacing.xxl, marginTop: spacing.sm }}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: radius.lg,
          backgroundColor: colors.primarySoft,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: spacing.xl,
        }}
      >
        <Ionicons name={icon} size={32} color={colors.primary} />
      </View>
      <AppText variant="display">{title}</AppText>
      {!!subtitle && (
        <AppText muted style={{ marginTop: spacing.sm }}>
          {subtitle}
        </AppText>
      )}
    </View>
  );
}
