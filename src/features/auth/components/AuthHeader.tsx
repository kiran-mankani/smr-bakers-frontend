import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppText } from "@/components/ui";
import { BrandMark } from "@/components/common/BrandMark";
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
    <View style={{ marginBottom: spacing.xxl, marginTop: spacing.xs }}>
      <BrandMark style={{ marginBottom: spacing.xxl }} />
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: radius.md,
          backgroundColor: colors.accentSoft,
          borderWidth: 1,
          borderColor: "#E4D4B4",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: spacing.lg,
        }}
      >
        <Ionicons name={icon} size={24} color={colors.primary} />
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
