import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppText } from "@/components/ui";
import { colors, radius, shadow, spacing } from "@/theme";

export function StatCard({
  label,
  value,
  sub,
  icon,
  color = colors.primary,
  background = colors.primarySoft,
  onPress,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: keyof typeof Ionicons.glyphMap;
  color?: string;
  background?: string;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [styles.card, shadow(hovered ? 2 : 1), hovered && styles.cardHover, pressed && { opacity: 0.9 }]}
    >
      <View style={styles.top}>
        <AppText variant="smallBold" muted numberOfLines={1} style={{ flex: 1 }}>
          {label}
        </AppText>
        <View style={[styles.icon, { backgroundColor: background }]}>
          <Ionicons name={icon} size={18} color={color} />
        </View>
      </View>
      <AppText variant="h1" numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </AppText>
      {!!sub && (
        <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
          {sub}
        </AppText>
      )}
    </Pressable>
  );
}

/* Tappable attention row, e.g. "5 orders awaiting confirmation" */
export function AlertRow({
  icon,
  label,
  count,
  color,
  background,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  count: number;
  color: string;
  background: string;
  onPress: () => void;
}) {
  if (!count) return null;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [styles.alert, { borderLeftColor: color }, hovered && { backgroundColor: background }, pressed && { opacity: 0.85 }]}
    >
      <View style={[styles.alertIcon, { backgroundColor: background }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <AppText variant="bodyBold" style={{ flex: 1 }}>
        {count} {label}
      </AppText>
      <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
    </Pressable>
  );
}

export function Fab({ icon = "add", label, onPress }: { icon?: keyof typeof Ionicons.glyphMap; label?: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.fab, shadow(3), pressed && { backgroundColor: colors.primaryDark }]} accessibilityLabel={label ?? "Add"}>
      <Ionicons name={icon} size={22} color={colors.textInverse} />
      {!!label && (
        <AppText variant="bodyBold" color={colors.textInverse}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    flexBasis: 150,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  cardHover: { borderColor: "#D9CDB4" },
  top: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginBottom: spacing.xs },
  icon: { width: 36, height: 36, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
  alert: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
  },
  alertIcon: { width: 34, height: 34, borderRadius: radius.sm, alignItems: "center", justifyContent: "center" },
  fab: {
    position: "absolute",
    right: spacing.lg,
    bottom: spacing.xl,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    height: 52,
    paddingHorizontal: spacing.xl,
    borderRadius: 26,
    backgroundColor: colors.primary,
  },
});
