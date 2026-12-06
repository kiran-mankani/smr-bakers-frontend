import { View } from "react-native";
import { AppText } from "@/components/ui";
import { colors, spacing } from "@/theme";
import { formatPrice } from "@/utils/format";

export function PriceTag({
  price,
  finalPrice,
  size = "md",
}: {
  price: number;
  finalPrice: number;
  size?: "sm" | "md" | "lg";
}) {
  const hasDiscount = finalPrice < price;
  const variant = size === "lg" ? "h1" : size === "md" ? "h3" : "bodyBold";
  return (
    <View style={{ flexDirection: "row", alignItems: "baseline", gap: spacing.xs + 2, flexWrap: "wrap" }}>
      <AppText variant={variant}>{formatPrice(finalPrice)}</AppText>
      {hasDiscount && (
        <AppText
          variant={size === "lg" ? "body" : "small"}
          color={colors.textMuted}
          style={{ textDecorationLine: "line-through" }}
        >
          {formatPrice(price)}
        </AppText>
      )}
    </View>
  );
}
