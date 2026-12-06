import { Pressable, StyleSheet, Switch, View, type StyleProp, type ViewStyle } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius, spacing } from "@/theme";
import { initials } from "@/utils/format";
import { AppText } from "./AppText";

/* Small building blocks shared by many screens */

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }, style]} />;
}

export function SectionHeader({
  title,
  actionLabel,
  onAction,
  style,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.sectionHeader, style]}>
      <View style={styles.sectionTitle}>
        <View style={styles.sectionBar} />
        <AppText variant="h2" style={{ flexShrink: 1 }} numberOfLines={1}>
          {title}
        </AppText>
      </View>
      {!!actionLabel && (
        <Pressable onPress={onAction} hitSlop={8} style={styles.sectionAction}>
          <AppText variant="smallBold" color={colors.primary}>
            {actionLabel}
          </AppText>
          <Ionicons name="chevron-forward" size={14} color={colors.primary} />
        </Pressable>
      )}
    </View>
  );
}

export function ListItem({
  icon,
  iconColor = colors.primary,
  iconBackground = colors.primarySoft,
  title,
  subtitle,
  right,
  onPress,
  destructive,
  showChevron = true,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  iconBackground?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  destructive?: boolean;
  showChevron?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
        styles.listItem,
        (pressed || hovered) && { backgroundColor: colors.surfaceMuted },
      ]}
    >
      {icon && (
        <View style={[styles.listIcon, { backgroundColor: destructive ? colors.dangerSoft : iconBackground }]}>
          <Ionicons name={icon} size={20} color={destructive ? colors.danger : iconColor} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <AppText variant="bodyBold" color={destructive ? colors.danger : colors.text}>
          {title}
        </AppText>
        {!!subtitle && (
          <AppText variant="small" muted numberOfLines={2}>
            {subtitle}
          </AppText>
        )}
      </View>
      {right}
      {onPress && showChevron && !right && <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />}
    </Pressable>
  );
}

export function SwitchRow({
  title,
  subtitle,
  value,
  onValueChange,
  disabled,
}: {
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <View style={styles.switchRow}>
      <View style={{ flex: 1 }}>
        <AppText variant="bodyBold">{title}</AppText>
        {!!subtitle && (
          <AppText variant="small" muted>
            {subtitle}
          </AppText>
        )}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ true: colors.primary, false: colors.border }}
        thumbColor={colors.surface}
      />
    </View>
  );
}

export function Avatar({ uri, name, size = 56 }: { uri?: string; name?: string; size?: number }) {
  if (uri) {
    return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} contentFit="cover" />;
  }
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.primarySoft,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <AppText variant={size > 48 ? "h2" : "bodyBold"} color={colors.primaryDark}>
        {initials(name)}
      </AppText>
    </View>
  );
}

/* Image with a soft placeholder when the URL is empty or fails */
export function AppImage({
  uri,
  style,
  contentFit = "cover",
  icon = "image-outline",
}: {
  uri?: string;
  style?: StyleProp<ViewStyle>;
  contentFit?: "cover" | "contain";
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  if (!uri) {
    return (
      <View style={[styles.imagePlaceholder, style]}>
        <Ionicons name={icon} size={28} color={colors.textMuted} />
      </View>
    );
  }
  return (
    <Image
      source={{ uri }}
      style={[{ backgroundColor: colors.surfaceMuted }, style as object]}
      contentFit={contentFit}
      transition={200}
      cachePolicy="memory-disk"
    />
  );
}

export function ProgressBar({ progress, color = colors.primary }: { progress: number; color?: string }) {
  const pct = Math.max(0, Math.min(1, progress)) * 100;
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: color }]} />
    </View>
  );
}

export function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 1 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons
          key={i}
          name={rating >= i ? "star" : rating >= i - 0.5 ? "star-half" : "star-outline"}
          size={size}
          color={colors.star}
        />
      ))}
    </View>
  );
}

export function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <View style={{ flexDirection: "row", gap: spacing.sm }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Pressable key={i} onPress={() => onChange(i)} hitSlop={4} accessibilityLabel={`${i} star`}>
          <Ionicons name={value >= i ? "star" : "star-outline"} size={32} color={colors.star} />
        </Pressable>
      ))}
    </View>
  );
}

/* Label/value line used in summaries */
export function Row({
  label,
  value,
  bold,
  valueColor,
}: {
  label: string;
  value: string;
  bold?: boolean;
  valueColor?: string;
}) {
  return (
    <View style={styles.row}>
      <AppText variant={bold ? "h3" : "body"} muted={!bold}>
        {label}
      </AppText>
      <AppText variant={bold ? "h3" : "bodyBold"} color={valueColor}>
        {value}
      </AppText>
    </View>
  );
}

/* Inline banner for warnings / info */
export function Banner({
  tone = "info",
  icon,
  title,
  message,
  style,
  action,
}: {
  tone?: "info" | "warning" | "danger" | "success";
  icon?: keyof typeof Ionicons.glyphMap;
  title?: string;
  message: string;
  style?: StyleProp<ViewStyle>;
  /* Optional button shown under the message */
  action?: React.ReactNode;
}) {
  const palette = {
    info: [colors.info, colors.infoSoft],
    warning: [colors.warning, colors.warningSoft],
    danger: [colors.danger, colors.dangerSoft],
    success: [colors.success, colors.successSoft],
  }[tone];
  const defaultIcon = { info: "information-circle", warning: "warning", danger: "alert-circle", success: "checkmark-circle" }[
    tone
  ] as keyof typeof Ionicons.glyphMap;
  return (
    <View style={[styles.banner, { backgroundColor: palette[1] }, style]}>
      <Ionicons name={icon ?? defaultIcon} size={20} color={palette[0]} />
      <View style={{ flex: 1 }}>
        {!!title && (
          <AppText variant="bodyBold" color={palette[0]}>
            {title}
          </AppText>
        )}
        <AppText variant="small" color={colors.text}>
          {message}
        </AppText>
        {action}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  sectionTitle: { flexDirection: "row", alignItems: "center", gap: spacing.sm, flexShrink: 1 },
  sectionBar: { width: 4, height: 18, borderRadius: 2, backgroundColor: colors.accent },
  sectionAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg,
  },
  listIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  imagePlaceholder: {
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 3 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.xs + 1,
  },
  banner: {
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    alignItems: "flex-start",
  },
});
