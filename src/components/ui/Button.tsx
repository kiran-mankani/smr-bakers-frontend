import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius, shadow, spacing, typography } from "@/theme";
import { AppText } from "./AppText";

/* Pressable state incl. the web-only `hovered` flag */
type PressState = { pressed: boolean; hovered?: boolean };

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "accent";
type Size = "sm" | "md" | "lg";

export interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  icon?: keyof typeof Ionicons.glyphMap;
  iconRight?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

const VARIANTS: Record<Variant, { bg: string; fg: string; border?: string; pressed: string; raised?: boolean }> = {
  primary: { bg: colors.primary, fg: colors.textInverse, pressed: colors.primaryDark, raised: true },
  accent: { bg: colors.accent, fg: colors.textInverse, pressed: "#A07D48", raised: true },
  secondary: { bg: colors.primarySoft, fg: colors.primaryDark, pressed: "#D9DCEC" },
  outline: { bg: colors.surface, fg: colors.text, border: colors.border, pressed: colors.surfaceMuted },
  ghost: { bg: "transparent", fg: colors.primary, pressed: colors.primarySoft },
  danger: { bg: colors.dangerSoft, fg: colors.danger, pressed: "#FCD4D4" },
};

const SIZES: Record<Size, { height: number; px: number; text: keyof typeof typography; icon: number }> = {
  sm: { height: 36, px: spacing.md + 2, text: "smallBold", icon: 16 },
  md: { height: 48, px: spacing.xl, text: "bodyBold", icon: 18 },
  lg: { height: 54, px: spacing.xxl, text: "h3", icon: 20 },
};

export function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  loading,
  disabled,
  fullWidth = true,
  style,
}: ButtonProps) {
  const v = VARIANTS[variant];
  const s = SIZES[size];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed, hovered }: PressState) => [
        styles.base,
        v.raised && !isDisabled && shadow(1),
        {
          height: s.height,
          paddingHorizontal: s.px,
          backgroundColor: pressed || hovered ? v.pressed : v.bg,
          borderColor: v.border ?? "transparent",
          borderWidth: v.border ? 1 : 0,
          opacity: isDisabled ? 0.55 : 1,
          alignSelf: fullWidth ? "stretch" : "flex-start",
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <View style={styles.row}>
          {icon && <Ionicons name={icon} size={s.icon} color={v.fg} />}
          <AppText variant={s.text} color={v.fg} numberOfLines={1}>
            {title}
          </AppText>
          {iconRight && <Ionicons name={iconRight} size={s.icon} color={v.fg} />}
        </View>
      )}
    </Pressable>
  );
}

export function IconButton({
  icon,
  onPress,
  color = colors.text,
  background = colors.surface,
  size = 40,
  badge,
  accessibilityLabel,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  color?: string;
  background?: string;
  size?: number;
  badge?: number;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed, hovered }: PressState) => [
        styles.iconBtn,
        { width: size, height: size, backgroundColor: hovered ? colors.surfaceMuted : background, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Ionicons name={icon} size={size * 0.5} color={color} />
      {!!badge && badge > 0 && (
        <View style={styles.badge}>
          <AppText variant="caption" color={colors.textInverse} style={{ fontSize: 10, lineHeight: 13 }}>
            {badge > 99 ? "99+" : badge}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  iconBtn: {
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.surface,
  },
});
