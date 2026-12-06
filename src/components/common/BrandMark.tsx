import { View, type StyleProp, type ViewStyle } from "react-native";
import { AppText } from "@/components/ui";
import { colors, radius, spacing } from "@/theme";

/* SMR logo lock-up: navy monogram tile with a gold edge + wordmark */
export function BrandMark({
  size = 44,
  showText = true,
  subtitle = "Bakers & Sweets",
  inverse,
  style,
}: {
  size?: number;
  showText?: boolean;
  subtitle?: string;
  /* Light text, for use on navy backgrounds */
  inverse?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[{ flexDirection: "row", alignItems: "center", gap: spacing.sm + 2 }, style]}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size >= 40 ? radius.md : radius.sm,
          backgroundColor: inverse ? colors.cream : colors.primary,
          borderWidth: 1.5,
          borderColor: colors.accent,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <AppText
          color={inverse ? colors.primary : colors.cream}
          style={{ fontSize: size * 0.3, lineHeight: size * 0.38, fontWeight: "800", letterSpacing: 0.5 }}
        >
          SMR
        </AppText>
      </View>
      {showText && (
        <View>
          <AppText variant="h3" color={inverse ? colors.textInverse : colors.text} style={{ letterSpacing: 0.2 }}>
            SMR Bakers
          </AppText>
          <AppText variant="caption" color={inverse ? colors.cream : colors.accent} style={{ fontWeight: "700", letterSpacing: 1.2 }}>
            {subtitle.toUpperCase()}
          </AppText>
        </View>
      )}
    </View>
  );
}
