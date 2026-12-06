import { Linking, Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppImage, AppText, Card, Divider, Row } from "@/components/ui";
import { colors, radius, spacing } from "@/theme";
import { formatDateTime, formatPrice, formatUnit } from "@/utils/format";
import { historyLabel, ORDER_PROGRESS, ORDER_STATUS_META } from "@/utils/status";
import type { Order, OrderStatus } from "@/types/api";

/* Building blocks shared by the customer and admin order screens */

export function OrderProgress({ status, history }: { status: OrderStatus; history: Order["statusHistory"] }) {
  const reached = ORDER_PROGRESS.indexOf(status);
  const timeFor = (s: string) => history.find((h) => h.status === s)?.at;

  return (
    <View>
      {ORDER_PROGRESS.map((step, i) => {
        const done = i <= reached;
        const meta = ORDER_STATUS_META[step];
        const at = timeFor(step);
        const last = i === ORDER_PROGRESS.length - 1;
        return (
          <View key={step} style={styles.step}>
            <View style={{ alignItems: "center" }}>
              <View style={[styles.dot, { backgroundColor: done ? colors.primary : colors.surfaceMuted }]}>
                <Ionicons name={done ? "checkmark" : meta.icon} size={14} color={done ? colors.textInverse : colors.textMuted} />
              </View>
              {!last && <View style={[styles.line, { backgroundColor: i < reached ? colors.primary : colors.border }]} />}
            </View>
            <View style={{ flex: 1, paddingBottom: last ? 0 : spacing.lg }}>
              <AppText variant={done ? "bodyBold" : "body"} color={done ? colors.text : colors.textMuted}>
                {meta.label}
              </AppText>
              {at && (
                <AppText variant="small" muted>
                  {formatDateTime(at)}
                </AppText>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function StatusHistory({ history }: { history: Order["statusHistory"] }) {
  return (
    <View style={{ gap: spacing.md }}>
      {[...history].reverse().map((h, i) => (
        <View key={i} style={{ flexDirection: "row", gap: spacing.md }}>
          <View style={[styles.historyDot, i === 0 && { backgroundColor: colors.primary }]} />
          <View style={{ flex: 1 }}>
            <AppText variant="bodyBold">{historyLabel(h.status)}</AppText>
            {!!h.note && (
              <AppText variant="small" muted>
                {h.note}
              </AppText>
            )}
            <AppText variant="caption" color={colors.textMuted}>
              {formatDateTime(h.at)}
              {h.changedBy && typeof h.changedBy === "object" ? ` · ${h.changedBy.name}` : ""}
            </AppText>
          </View>
        </View>
      ))}
    </View>
  );
}

export function OrderItemsCard({ order, footer }: { order: Order; footer?: (index: number) => React.ReactNode }) {
  return (
    <Card>
      <AppText variant="h3" style={{ marginBottom: spacing.sm }}>
        Items ({order.items.length})
      </AppText>
      {order.items.map((it, i) => (
        <View key={`${it.productId}-${i}`}>
          {i > 0 && <Divider />}
          <View style={styles.item}>
            <AppImage uri={it.image} style={styles.itemImage} />
            <View style={{ flex: 1 }}>
              <AppText variant="bodyBold" numberOfLines={2}>
                {it.productName}
              </AppText>
              <AppText variant="small" muted>
                {formatUnit(it.unit, it.unitValue)} · {it.quantity} × {formatPrice(it.finalPrice)}
              </AppText>
              {footer?.(i)}
            </View>
            <AppText variant="bodyBold">{formatPrice(it.subtotal)}</AppText>
          </View>
        </View>
      ))}
    </Card>
  );
}

export function OrderTotalsCard({ order }: { order: Order }) {
  return (
    <Card>
      <AppText variant="h3" style={{ marginBottom: spacing.sm }}>
        Payment summary
      </AppText>
      <Row label="Items total" value={formatPrice(order.subtotal)} />
      {order.discount > 0 && <Row label="Product discount" value={`− ${formatPrice(order.discount)}`} valueColor={colors.success} />}
      {order.couponDiscount > 0 && (
        <Row label={`Coupon (${order.couponCode})`} value={`− ${formatPrice(order.couponDiscount)}`} valueColor={colors.success} />
      )}
      <Row label="Delivery fee" value={order.deliveryFee ? formatPrice(order.deliveryFee) : "FREE"} />
      <Divider style={{ marginVertical: spacing.sm }} />
      <Row label="Total" value={formatPrice(order.total)} bold />
    </Card>
  );
}

export function AddressBlock({ address, callable }: { address: Order["shippingAddress"]; callable?: boolean }) {
  const lines = [address.addressLine, address.area, address.landmark && `Near ${address.landmark}`, [address.city, address.province, address.postalCode].filter(Boolean).join(", ")]
    .filter(Boolean)
    .join("\n");
  return (
    <View style={{ flexDirection: "row", gap: spacing.md }}>
      <View style={styles.addrIcon}>
        <Ionicons name="location" size={20} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="bodyBold">{address.fullName}</AppText>
        <AppText variant="small" muted>
          {lines}
        </AppText>
        <AppText variant="small" muted>
          {address.phone}
        </AppText>
      </View>
      {callable && (
        <Pressable onPress={() => Linking.openURL(`tel:${address.phone}`)} style={styles.callBtn} accessibilityLabel="Call customer">
          <Ionicons name="call" size={18} color={colors.textInverse} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: "row", gap: spacing.md },
  dot: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  line: { width: 2, flex: 1, marginVertical: 2 },
  historyDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.border, marginTop: 6 },
  item: { flexDirection: "row", gap: spacing.md, paddingVertical: spacing.md, alignItems: "center" },
  itemImage: { width: 52, height: 52, borderRadius: radius.sm },
  addrIcon: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  callBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center", alignSelf: "center" },
});
