import { StyleSheet, View } from "react-native";
import { AppText, Button } from "@/components/ui";
import { colors, radius, spacing } from "@/theme";
import { formatDateTime, formatPrice } from "@/utils/format";
import { PAYMENT_METHOD_META } from "@/utils/status";
import type { Order } from "@/types/api";

/* On-screen receipt, drawn from the order itself so it shows instantly.
   Mirrors the PDF the backend stores on Cloudinary and emails out. */
export function ReceiptCard({
  order,
  customer,
  available,
  downloading,
  onDownload,
}: {
  order: Order;
  customer?: { name?: string; email?: string } | null;
  /* PDF exists for COD orders and paid online orders */
  available: boolean;
  downloading?: boolean;
  onDownload: () => void;
}) {
  const a = order.shippingAddress;
  const cancelled = order.orderStatus === "cancelled";
  const saved = (order.discount || 0) + (order.couponDiscount || 0);

  return (
    <View style={styles.card}>
      {/* Brand header */}
      <View style={styles.header}>
        <View>
          <AppText variant="h2" color={colors.textInverse}>
            SMR Bakers
          </AppText>
          <AppText variant="caption" color={colors.accent} style={styles.tagline}>
            BAKERS & SWEETS
          </AppText>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <AppText variant="bodyBold" color={colors.textInverse} style={{ letterSpacing: 1 }}>
            RECEIPT
          </AppText>
          <AppText variant="caption" color={colors.cream}>
            #{order.orderNumber}
          </AppText>
          <AppText variant="caption" color={colors.cream}>
            {formatDateTime(order.createdAt)}
          </AppText>
        </View>
      </View>

      <View style={styles.body}>
        {/* Who / where / how */}
        <View style={styles.infoRow}>
          <Info title="Billed to" lines={[customer?.name || a.fullName, customer?.email, a.phone]} />
          <Info
            title="Deliver to"
            lines={[a.addressLine, [a.area, a.city].filter(Boolean).join(", "), a.landmark ? `Near ${a.landmark}` : ""]}
          />
          <Info title="Payment" lines={[PAYMENT_METHOD_META[order.payment.method].label, `Status: ${order.payment.status.replace(/_/g, " ")}`]} />
        </View>

        {/* Items */}
        <View style={styles.tableHead}>
          <AppText variant="caption" style={[styles.th, { flex: 1 }]}>
            ITEM
          </AppText>
          <AppText variant="caption" style={[styles.th, { width: 44, textAlign: "right" }]}>
            QTY
          </AppText>
          <AppText variant="caption" style={[styles.th, { width: 92, textAlign: "right" }]}>
            AMOUNT
          </AppText>
        </View>
        {order.items.map((it) => (
          <View key={String(it.productId)} style={styles.itemRow}>
            <View style={{ flex: 1 }}>
              <AppText variant="small" numberOfLines={2}>
                {it.productName}
              </AppText>
              <AppText variant="caption" color={colors.textMuted}>
                {formatPrice(it.price)}
                {it.discount ? ` · ${Math.round(it.discount)}% off` : ""}
              </AppText>
            </View>
            <AppText variant="small" style={{ width: 44, textAlign: "right" }}>
              {it.quantity}
            </AppText>
            <AppText variant="smallBold" style={{ width: 92, textAlign: "right" }}>
              {formatPrice(it.subtotal)}
            </AppText>
          </View>
        ))}

        {/* Totals */}
        <View style={styles.totals}>
          <Line label="Subtotal" value={formatPrice(order.subtotal)} />
          {order.discount > 0 && <Line label="Product discount" value={`- ${formatPrice(order.discount)}`} green />}
          {order.couponDiscount > 0 && (
            <Line label={`Coupon${order.couponCode ? ` (${order.couponCode})` : ""}`} value={`- ${formatPrice(order.couponDiscount)}`} green />
          )}
          <Line label="Delivery fee" value={order.deliveryFee > 0 ? formatPrice(order.deliveryFee) : "Free"} />
          <View style={styles.totalBar}>
            <AppText variant="h3" color={colors.textInverse}>
              Total
            </AppText>
            <AppText variant="h3" color={colors.textInverse}>
              {formatPrice(order.total)}
            </AppText>
          </View>
          {saved > 0 && (
            <AppText variant="smallBold" color={colors.success} align="right">
              You saved {formatPrice(saved)} on this order
            </AppText>
          )}
        </View>

        {available ? (
          <Button title="Download receipt (PDF)" icon="download-outline" variant="secondary" onPress={onDownload} loading={downloading} />
        ) : (
          <AppText variant="small" muted align="center">
            Your PDF receipt will be ready once the payment is complete.
          </AppText>
        )}
      </View>

      {cancelled && (
        <View pointerEvents="none" style={styles.stampWrap}>
          <View style={styles.stamp}>
            <AppText style={styles.stampText}>CANCELLED</AppText>
          </View>
        </View>
      )}
    </View>
  );
}

function Info({ title, lines }: { title: string; lines: (string | undefined)[] }) {
  const shown = lines.filter(Boolean) as string[];
  return (
    <View style={styles.info}>
      <AppText variant="caption" color={colors.accent} style={styles.infoTitle}>
        {title.toUpperCase()}
      </AppText>
      {shown.map((l, i) => (
        <AppText key={i} variant={i === 0 ? "smallBold" : "caption"} color={i === 0 ? colors.text : colors.textSecondary} numberOfLines={2}>
          {l}
        </AppText>
      ))}
    </View>
  );
}

function Line({ label, value, green }: { label: string; value: string; green?: boolean }) {
  return (
    <View style={styles.line}>
      <AppText variant="small" muted>
        {label}
      </AppText>
      <AppText variant="smallBold" color={green ? colors.success : colors.text}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.md,
    backgroundColor: colors.primary,
    padding: spacing.lg,
    borderBottomWidth: 3,
    borderBottomColor: colors.accent,
  },
  tagline: { fontWeight: "800", letterSpacing: 1.5, marginTop: 2 },
  body: { padding: spacing.lg, gap: spacing.md },
  infoRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  info: { flexGrow: 1, flexBasis: 140, gap: 2 },
  infoTitle: { fontWeight: "800", letterSpacing: 1, marginBottom: 2 },
  tableHead: {
    flexDirection: "row",
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
  },
  th: { fontWeight: "800", color: colors.primary, letterSpacing: 0.5 },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  totals: { gap: spacing.xs, alignSelf: "flex-end", width: "100%", maxWidth: 340 },
  line: { flexDirection: "row", justifyContent: "space-between" },
  totalBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginTop: spacing.xs,
  },
  stampWrap: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "center" },
  stamp: {
    transform: [{ rotate: "-20deg" }],
    borderWidth: 4,
    borderColor: colors.danger,
    borderRadius: radius.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xs,
    opacity: 0.35,
  },
  stampText: { color: colors.danger, fontSize: 40, lineHeight: 48, fontWeight: "900", letterSpacing: 2 },
});
