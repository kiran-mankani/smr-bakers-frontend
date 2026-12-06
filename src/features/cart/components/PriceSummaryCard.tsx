import { View } from "react-native";
import { AppText, Card, Divider, ProgressBar, Row } from "@/components/ui";
import { colors, spacing } from "@/theme";
import { formatPrice } from "@/utils/format";
import type { PriceSummary } from "@/types/api";

export function PriceSummaryCard({ summary, title = "Bill details" }: { summary: PriceSummary; title?: string }) {
  return (
    <Card>
      <AppText variant="h3" style={{ marginBottom: spacing.sm }}>
        {title}
      </AppText>
      <Row label={`Items (${summary.count})`} value={formatPrice(summary.subtotal)} />
      {summary.discount > 0 && <Row label="Product discount" value={`− ${formatPrice(summary.discount)}`} valueColor={colors.success} />}
      {summary.couponDiscount > 0 && (
        <Row label={`Coupon (${summary.couponCode})`} value={`− ${formatPrice(summary.couponDiscount)}`} valueColor={colors.success} />
      )}
      <Row
        label="Delivery fee"
        value={summary.deliveryFee === 0 ? "FREE" : formatPrice(summary.deliveryFee)}
        valueColor={summary.deliveryFee === 0 ? colors.success : undefined}
      />
      <Divider style={{ marginVertical: spacing.sm }} />
      <Row label="To pay" value={formatPrice(summary.total)} bold />
      {summary.discount + summary.couponDiscount > 0 && (
        <View style={{ marginTop: spacing.sm, backgroundColor: colors.successSoft, padding: spacing.sm, borderRadius: 8 }}>
          <AppText variant="smallBold" color={colors.success} align="center">
            You save {formatPrice(summary.discount + summary.couponDiscount)} on this order 🎉
          </AppText>
        </View>
      )}
    </Card>
  );
}

/* "Add Rs. 450 more for FREE delivery" */
export function FreeDeliveryProgress({ summary }: { summary: PriceSummary }) {
  if (!summary.freeDeliveryThreshold || summary.itemsTotal <= 0) return null;
  const unlocked = summary.deliveryFee === 0;
  return (
    <Card elevated={false} style={{ gap: spacing.sm, backgroundColor: unlocked ? colors.successSoft : colors.accentSoft, borderWidth: 0 }}>
      <AppText variant="smallBold" color={unlocked ? colors.success : colors.text}>
        {unlocked
          ? "🎉 You've unlocked FREE delivery!"
          : `Add ${formatPrice(summary.amountForFreeDelivery)} more for FREE delivery`}
      </AppText>
      <ProgressBar
        progress={summary.itemsTotal / summary.freeDeliveryThreshold}
        color={unlocked ? colors.success : colors.accent}
      />
    </Card>
  );
}
