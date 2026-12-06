import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppText, Badge } from "@/components/ui";
import { colors, radius, spacing } from "@/theme";
import type { Address } from "@/types/api";

const LABEL_ICON: Record<string, keyof typeof Ionicons.glyphMap> = {
  home: "home-outline",
  office: "briefcase-outline",
  work: "briefcase-outline",
};

export function AddressCard({
  address,
  selected,
  onPress,
  right,
  footer,
}: {
  address: Address;
  selected?: boolean;
  onPress?: () => void;
  right?: React.ReactNode;
  /* Extra row under the address text (e.g. "Set as default") */
  footer?: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={[styles.card, selected && { borderColor: colors.primary, backgroundColor: colors.primarySoft }]}
    >
      <View style={styles.icon}>
        <Ionicons name={LABEL_ICON[address.label?.toLowerCase()] ?? "location-outline"} size={20} color={colors.primary} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <AppText variant="bodyBold">{address.label || "Address"}</AppText>
          {address.isDefault && <Badge label="Default" />}
        </View>
        <AppText variant="small">{address.fullName} · {address.phone}</AppText>
        <AppText variant="small" muted numberOfLines={2}>
          {[address.addressLine, address.area, address.city].filter(Boolean).join(", ")}
        </AppText>
        {footer}
      </View>
      {right ?? (onPress && <Ionicons name={selected ? "radio-button-on" : "radio-button-off"} size={22} color={selected ? colors.primary : colors.textMuted} />)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
});
