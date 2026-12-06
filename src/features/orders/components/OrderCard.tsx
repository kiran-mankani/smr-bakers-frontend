import { StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppImage, AppText, Card, OrderStatusBadge, PaymentStatusBadge } from "@/components/ui";
import { colors, radius, spacing } from "@/theme";
import { formatDateTime, formatPrice } from "@/utils/format";
import { PAYMENT_METHOD_META } from "@/utils/status";
import type { Order } from "@/types/api";

export function OrderCard({ order, onPress, showCustomer }: { order: Order; onPress: () => void; showCustomer?: boolean }) {
  const itemCount = order.items.reduce((s, i) => s + i.quantity, 0);
  const customer = typeof order.userId === "object" && order.userId ? order.userId.name : order.shippingAddress.fullName;

  return (
    <Card onPress={onPress} style={{ gap: spacing.md }}>
      <View style={styles.top}>
        <View style={{ flex: 1 }}>
          <AppText variant="h3">#{order.orderNumber}</AppText>
          <AppText variant="small" muted>
            {formatDateTime(order.createdAt)}
          </AppText>
        </View>
        <OrderStatusBadge status={order.orderStatus} />
      </View>

      {showCustomer && (
        <View style={styles.meta}>
          <Ionicons name="person-outline" size={14} color={colors.textSecondary} />
          <AppText variant="small" muted numberOfLines={1} style={{ flex: 1 }}>
            {customer} · {order.shippingAddress.city}
          </AppText>
        </View>
      )}

      <View style={styles.thumbs}>
        {order.items.slice(0, 4).map((it, i) => (
          <AppImage key={`${it.productId}-${i}`} uri={it.image} style={styles.thumb} />
        ))}
        {order.items.length > 4 && (
          <View style={[styles.thumb, styles.more]}>
            <AppText variant="smallBold" muted>
              +{order.items.length - 4}
            </AppText>
          </View>
        )}
      </View>

      <View style={styles.bottom}>
        <View style={{ gap: 4 }}>
          <AppText variant="small" muted>
            {itemCount} item{itemCount === 1 ? "" : "s"} · {PAYMENT_METHOD_META[order.payment.method]?.label}
          </AppText>
          <PaymentStatusBadge status={order.payment.status} />
        </View>
        <AppText variant="h2">{formatPrice(order.total)}</AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "flex-start", gap: spacing.sm },
  meta: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  thumbs: { flexDirection: "row", gap: spacing.sm },
  thumb: { width: 48, height: 48, borderRadius: radius.sm },
  more: { backgroundColor: colors.surfaceMuted, alignItems: "center", justifyContent: "center" },
  bottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
});
