import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius, spacing } from "@/theme";
import { AppText } from "./AppText";

interface Props {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  loading?: boolean;
  size?: "sm" | "md";
  /* When at `min`, the minus button becomes a trash icon and calls onRemove */
  onRemove?: () => void;
}

export function QuantityStepper({ value, onChange, min = 1, max = 99, loading, size = "md", onRemove }: Props) {
  const dim = size === "sm" ? 30 : 38;
  const atMin = value <= min;
  const showTrash = atMin && !!onRemove;

  return (
    <View style={[styles.wrap, { height: dim }]}>
      <Pressable
        accessibilityLabel={showTrash ? "Remove" : "Decrease quantity"}
        disabled={loading || (atMin && !onRemove)}
        onPress={() => (showTrash ? onRemove?.() : onChange(value - 1))}
        style={[styles.btn, { width: dim, height: dim }]}
        hitSlop={4}
      >
        <Ionicons
          name={showTrash ? "trash-outline" : "remove"}
          size={size === "sm" ? 16 : 18}
          color={showTrash ? colors.danger : atMin ? colors.textMuted : colors.primary}
        />
      </Pressable>
      <View style={[styles.value, { minWidth: dim }]}>
        {loading ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <AppText variant={size === "sm" ? "smallBold" : "bodyBold"}>{value}</AppText>
        )}
      </View>
      <Pressable
        accessibilityLabel="Increase quantity"
        disabled={loading || value >= max}
        onPress={() => onChange(value + 1)}
        style={[styles.btn, { width: dim, height: dim }]}
        hitSlop={4}
      >
        <Ionicons name="add" size={size === "sm" ? 16 : 18} color={value >= max ? colors.textMuted : colors.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
  },
  btn: { alignItems: "center", justifyContent: "center" },
  value: { alignItems: "center", paddingHorizontal: spacing.xs },
});
