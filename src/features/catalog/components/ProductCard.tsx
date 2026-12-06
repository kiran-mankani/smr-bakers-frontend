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
  /* "row": full-width card, picture left and details right (category page) */
  variant?: "grid" | "row";
}

/* Grid / carousel card. ADD / stepper floats on the image so the price row
   always has the full card width and never wraps, even in narrow columns. */
export const ProductCard = memo(function ProductCard({ product, style, variant = "grid" }: Props) {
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

  const cartControl = outOfStock ? null : inCart > 0 ? (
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
      <Ionicons name="add" size={16} color={colors.textInverse} />
      <AppText variant="smallBold" color={colors.textInverse} style={{ letterSpacing: 0.5 }}>
        ADD
      </AppText>
    </Pressable>
  );

  if (variant === "row") {
    return (
      <Pressable
        onPress={() => router.push(`/product/${product._id}`)}
        style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
          styles.card,
          styles.rowCard,
          shadow(hovered ? 2 : 1),
          hovered && { borderColor: "#D9CDB4" },
          pressed && { opacity: 0.95 },
          style,
        ]}
        accessibilityLabel={product.name}
      >
        <View style={styles.rowMedia}>
          <AppImage uri={product.images[0]} style={styles.image} contentFit="contain" />
          {product.discount > 0 && (
            <View style={styles.discount}>
              <AppText variant="caption" color={colors.textInverse} style={{ fontWeight: "800" }}>
                {Math.round(product.discount)}% OFF
              </AppText>
            </View>
          )}
          {outOfStock && (
            <View style={styles.soldOut}>
              <AppText variant="caption" color={colors.textInverse} style={{ fontWeight: "800" }}>
                Out of stock
              </AppText>
            </View>
          )}
        </View>

        <View style={styles.rowBody}>
          <View style={{ flexDirection: "row", gap: spacing.xs }}>
            <AppText variant="bodyBold" numberOfLines={2} style={{ flex: 1 }}>
              {product.name}
            </AppText>
            <Pressable
              onPress={() => wishlist.toggle(product._id)}
              hitSlop={8}
              accessibilityLabel={liked ? "Remove from wishlist" : "Add to wishlist"}
            >
              <Ionicons name={liked ? "heart" : "heart-outline"} size={18} color={liked ? colors.danger : colors.textMuted} />
            </Pressable>
          </View>
          <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
            {[product.brand, formatUnit(product.unit, product.unitValue)].filter(Boolean).join(" · ")}
          </AppText>
          {lowStock && (
            <AppText variant="caption" color={colors.warning} style={{ fontWeight: "700" }}>
              Only {product.stock} left
            </AppText>
          )}

          <View style={styles.rowFooter}>
            <View style={{ flexShrink: 0 }}>
              {hasDiscount && (
                <AppText variant="caption" color={colors.textMuted} numberOfLines={1} style={styles.strike}>
                  {formatPrice(product.price)}
                </AppText>
              )}
              <AppText variant="h3" color={colors.primary} numberOfLines={1}>
                {formatPrice(product.finalPrice)}
              </AppText>
            </View>
            {cartControl}
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={() => router.push(`/product/${product._id}`)}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
        styles.card,
        shadow(hovered ? 3 : 1),
        hovered && styles.cardHover,
        pressed && { opacity: 0.95 },
        style,
      ]}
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
          <View style={styles.cartAction}>{cartControl}</View>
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
          <AppText variant="bodyBold" color={colors.primary} numberOfLines={1}>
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
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  cardHover: { borderColor: "#D9CDB4", transform: [{ translateY: -2 }] },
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
    backgroundColor: "rgba(20,28,64,0.55)",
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
    backgroundColor: colors.primary,
  },
  rowCard: { flexDirection: "row", padding: spacing.sm, gap: spacing.md },
  rowMedia: {
    width: 104,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    overflow: "hidden",
    alignSelf: "flex-start",
  },
  rowBody: { flex: 1, gap: 2, paddingVertical: spacing.xs, paddingRight: spacing.xs },
  rowFooter: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: spacing.sm,
    marginTop: "auto",
    paddingTop: spacing.sm,
  },
  stepperWrap: { borderRadius: radius.pill, backgroundColor: colors.surface },
  body: { paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.md, gap: 2 },
  name: { minHeight: 34 },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: spacing.xs + 2, marginTop: spacing.xs, flexWrap: "wrap" },
  strike: { textDecorationLine: "line-through" },
});
