import { memo } from "react";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AppImage, AppText, QuantityStepper } from "@/components/ui";
import { colors, radius, shadow, spacing } from "@/theme";
import { formatPrice, formatUnit } from "@/utils/format";
import { useAddToCart, useCartQuantities, useRemoveCartItem, useToggleWishlist, useUpdateCartItem } from "@/features/cart/hooks";
import type { Product } from "@/types/api";

interface Props {
  product: Product;
  style?: StyleProp<ViewStyle>;
}

/* Grid / carousel card. ADD / stepper floats on the image so the price row
   always has the full card width and never wraps, even in narrow columns. */
export const ProductCard = memo(function ProductCard({ product, style }: Props) {
  const quantities = useCartQuantities();
  const inCart = quantities.get(String(product._id)) ?? 0;
  const addToCart = useAddToCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const wishlist = useToggleWishlist();

  const liked = wishlist.isLiked(product._id);
  const outOfStock = product.stock <= 0;
  const lowStock = product.stockStatus === "low-stock" && !outOfStock;
  const busy = addToCart.isPending || updateItem.isPending || removeItem.isPending;
  const maxQty = Math.min(product.stock, product.maxOrderQuantity);
  const hasDiscount = product.finalPrice < product.price;

  return (
    <Pressable
      onPress={() => router.push(`/product/${product._id}`)}
      style={({ pressed }) => [styles.card, shadow(1), pressed && { opacity: 0.95 }, style]}
      accessibilityLabel={product.name}
    >
      <View style={styles.media}>
        <AppImage uri={product.images[0]} style={styles.image} contentFit="contain" />

        {product.discount > 0 && (
          <View style={styles.discount}>
            <AppText variant="caption" color={colors.textInverse} style={{ fontWeight: "800" }}>
              {Math.round(product.discount)}% OFF
            </AppText>
          </View>
        )}

        <Pressable
          onPress={() => wishlist.toggle(product._id)}
          hitSlop={8}
          style={[styles.heart, shadow(1)]}
          accessibilityLabel={liked ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Ionicons name={liked ? "heart" : "heart-outline"} size={16} color={liked ? colors.danger : colors.textSecondary} />
        </Pressable>

        {outOfStock ? (
          <View style={styles.soldOut}>
            <AppText variant="smallBold" color={colors.textInverse}>
              Out of stock
            </AppText>
          </View>
        ) : (
          <View style={styles.cartAction}>
            {inCart > 0 ? (
              <View style={[styles.stepperWrap, shadow(2)]}>
                <QuantityStepper
                  size="sm"
                  value={inCart}
                  max={maxQty}
                  loading={busy}
                  onChange={(q) => updateItem.mutate({ productId: product._id, quantity: q })}
                  onRemove={() => removeItem.mutate(product._id)}
                />
              </View>
            ) : (
              <Pressable
                disabled={busy}
                onPress={() => addToCart.add(product._id)}
                hitSlop={4}
                style={({ pressed }) => [styles.addBtn, shadow(2), pressed && { opacity: 0.85 }]}
                accessibilityLabel={`Add ${product.name} to cart`}
              >
                <Ionicons name="add" size={16} color={colors.primary} />
                <AppText variant="smallBold" color={colors.primary}>
                  ADD
                </AppText>
              </Pressable>
            )}
          </View>
        )}
      </View>

      <View style={styles.body}>
        <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
          {formatUnit(product.unit, product.unitValue)}
        </AppText>
        <AppText variant="smallBold" numberOfLines={2} style={styles.name}>
          {product.name}
        </AppText>

        <View style={styles.priceRow}>
          <AppText variant="bodyBold" numberOfLines={1}>
            {formatPrice(product.finalPrice)}
          </AppText>
          {hasDiscount && (
            <AppText variant="caption" color={colors.textMuted} numberOfLines={1} style={styles.strike}>
              {formatPrice(product.price)}
            </AppText>
          )}
        </View>

        {lowStock && (
          <AppText variant="caption" color={colors.warning} style={{ fontWeight: "700" }}>
            Only {product.stock} left
          </AppText>
        )}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: "hidden",
  },
  media: {
    margin: spacing.xs + 2,
    marginBottom: 0,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    overflow: "hidden",
  },
  image: { width: "100%", aspectRatio: 1 },
  discount: {
    position: "absolute",
    top: spacing.xs + 2,
    left: spacing.xs + 2,
    backgroundColor: colors.accent,
    borderRadius: radius.sm,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  heart: {
    position: "absolute",
    top: spacing.xs + 2,
    right: spacing.xs + 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  soldOut: {
    position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: "rgba(17,24,39,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  cartAction: { position: "absolute", right: spacing.xs + 2, bottom: spacing.xs + 2 },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    height: 30,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  stepperWrap: { borderRadius: radius.pill, backgroundColor: colors.surface },
  body: { paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.md, gap: 2 },
  name: { minHeight: 34 },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: spacing.xs + 2, marginTop: spacing.xs, flexWrap: "wrap" },
  strike: { textDecorationLine: "line-through" },
});
