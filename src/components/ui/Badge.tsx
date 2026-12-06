import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius, spacing } from "@/theme";
import { ORDER_STATUS_META, PAYMENT_STATUS_META } from "@/utils/status";
import type { OrderStatus, PaymentStatus } from "@/types/api";
import { AppText } from "./AppText";

interface BadgeProps {
  label: string;
  color?: string;
  background?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
}

export function Badge({ label, color = colors.primaryDark, background = colors.primarySoft, icon, style }: BadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor: background }, style]}>
      {icon && <Ionicons name={icon} size={12} color={color} />}
      <AppText variant="caption" color={color} style={styles.text}>
        {label}
      </AppText>
    </View>
  );
}

export const OrderStatusBadge = ({ status }: { status: OrderStatus }) => {
  const m = ORDER_STATUS_META[status] ?? ORDER_STATUS_META.pending;
  return <Badge label={m.label} color={m.color} background={m.background} icon={m.icon} />;
};

export const PaymentStatusBadge = ({ status }: { status: PaymentStatus }) => {
  const m = PAYMENT_STATUS_META[status] ?? PAYMENT_STATUS_META.pending;
  return <Badge label={m.label} color={m.color} background={m.background} icon={m.icon} />;
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  text: { fontWeight: "700" },
});
