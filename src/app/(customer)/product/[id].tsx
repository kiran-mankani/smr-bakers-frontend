import { useLayoutEffect, useState } from "react";
import { ScrollView, Share, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AppText, Badge, Button, Card, ErrorView, IconButton, LoadingView, QuantityStepper, StickyFooter, Stars } from "@/components/ui";
import { ImageCarousel } from "@/features/catalog/components/ImageCarousel";
import { PriceTag } from "@/features/catalog/components/PriceTag";
import { ProductRail } from "@/features/catalog/components/ProductRail";
import { ReviewsSection } from "@/features/catalog/components/ReviewsSection";
import { useProduct, useRelatedProducts } from "@/features/catalog/hooks";
import { useAddToCart, useCartQuantities, useToggleWishlist } from "@/features/cart/hooks";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import { colors, radius, spacing, pageContainer } from "@/theme";
import { formatUnit } from "@/utils/format";
import type { Product } from "@/types/api";
import { SHOW_SCROLLBAR } from "@/hooks/useProductGrid";

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { isTablet } = useBreakpoint();
  const { data: product, isLoading, error, refetch } = useProduct(id);
  const related = useRelatedProducts(id);
  const addToCart = useAddToCart();
  const inCart = useCartQuantities().get(String(product?._id)) ?? 0;
  const [qty, setQty] = useState(1);

  useLayoutEffect(() => {
    navigation.setOptions({ headerRight: () => (product ? <HeaderActions product={product} /> : null) });
  }, [navigation, product]);

  if (isLoading) return <LoadingView />;
  if (error || !product) return <ErrorView error={error ?? new Error("Product not found")} onRetry={refetch} />;

  const outOfStock = product.stock <= 0;
  const maxQty = Math.max(1, Math.min(product.stock, product.maxOrderQuantity) - inCart);
  const category = typeof product.categoryId === "object" ? product.categoryId : null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 44, paddingBottom: spacing.xxxl }} showsVerticalScrollIndicator={SHOW_SCROLLBAR}>
        <View style={[pageContainer(), isTablet && styles.split]}>
        <View style={isTablet ? styles.mediaCol : undefined}>
          <ImageCarousel images={product.images} height={isTablet ? 460 : 340} />
        </View>

        <View style={isTablet ? styles.infoCol : undefined}>
        <View style={[styles.info, isTablet && styles.infoWide]}>
          <View style={{ flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" }}>
            {category && <Badge label={category.name} color={colors.textSecondary} background={colors.surfaceMuted} />}
            {product.discount > 0 && <Badge label={`${Math.round(product.discount)}% OFF`} color={colors.textInverse} background={colors.accent} />}
            {outOfStock ? (
              <Badge label="Out of stock" color={colors.danger} background={colors.dangerSoft} />
            ) : product.stockStatus === "low-stock" ? (
              <Badge label={`Only ${product.stock} left`} color={colors.warning} background={colors.warningSoft} icon="flash" />
            ) : (
              <Badge label="In stock" color={colors.success} background={colors.successSoft} icon="checkmark" />
            )}
          </View>

          <AppText variant="h1" style={{ marginTop: spacing.md }}>
            {product.name}
          </AppText>
          <AppText muted style={{ marginTop: 2 }}>
            {[product.brand, formatUnit(product.unit, product.unitValue)].filter(Boolean).join(" · ")}
          </AppText>

          {product.ratingCount > 0 && (
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs, marginTop: spacing.sm }}>
              <Stars rating={product.ratingAverage} />
              <AppText variant="small" muted>
                {product.ratingAverage.toFixed(1)} ({product.ratingCount})
              </AppText>
            </View>
          )}

          <View style={{ marginTop: spacing.lg }}>
            <PriceTag price={product.price} finalPrice={product.finalPrice} size="lg" />
            {product.discount > 0 && (
              <AppText variant="smallBold" color={colors.success} style={{ marginTop: 2 }}>
                You save Rs. {(product.price - product.finalPrice).toFixed(0)}
              </AppText>
            )}
          </View>
        </View>

        <View style={{ paddingHorizontal: spacing.lg, gap: spacing.md, marginTop: spacing.md }}>
          <View style={styles.perks}>
            {[
              { icon: "bicycle-outline" as const, label: "Fast delivery" },
              { icon: "shield-checkmark-outline" as const, label: "Quality checked" },
              { icon: "cash-outline" as const, label: "Cash on delivery" },
            ].map((p) => (
              <View key={p.label} style={styles.perk}>
                <Ionicons name={p.icon} size={20} color={colors.primary} />
                <AppText variant="caption" align="center" color={colors.textSecondary}>
                  {p.label}
                </AppText>
              </View>
            ))}
          </View>

          <Card>
            <AppText variant="h3" style={{ marginBottom: spacing.sm }}>
              About this product
            </AppText>
            <AppText muted>{product.description}</AppText>
          </Card>

          <ReviewsSection product={product} />
        </View>
        </View>
        </View>

        <View style={pageContainer()}>
          <ProductRail title="You may also like" products={related.data} loading={related.isLoading} />
        </View>
      </ScrollView>

      <StickyFooter>
        {outOfStock ? (
          <Button title="Currently out of stock" disabled variant="outline" />
        ) : (
          <View style={{ flexDirection: "row", gap: spacing.md, alignItems: "center" }}>
            {inCart > 0 ? (
              <>
                <View style={{ flex: 1 }}>
                  <AppText variant="smallBold">{inCart} in your cart</AppText>
                  <AppText variant="caption" muted>
                    Add more or review your cart
                  </AppText>
                </View>
                <Button title="Go to cart" icon="cart" fullWidth={false} onPress={() => router.push("/cart")} />
              </>
            ) : (
              <>
                <QuantityStepper value={qty} onChange={setQty} max={maxQty} />
                <Button
                  title="Add to cart"
                  icon="cart-outline"
                  style={{ flex: 1 }}
                  loading={addToCart.isPending}
                  onPress={() => addToCart.add(product._id, qty)}
                />
              </>
            )}
          </View>
        )}
      </StickyFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  info: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  split: { flexDirection: "row", alignItems: "flex-start", gap: spacing.xxl, paddingHorizontal: spacing.xxl, paddingTop: spacing.lg },
  mediaCol: { flex: 1, borderRadius: radius.xl, overflow: "hidden", borderWidth: 1, borderColor: colors.border },
  infoCol: { flex: 1, minWidth: 0 },
  infoWide: { borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, marginHorizontal: spacing.lg, padding: spacing.xxl },
  perks: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
  },
  perk: { flex: 1, alignItems: "center", gap: 4 },
});

/* Share + wishlist buttons in the transparent header */
function HeaderActions({ product }: { product: Product }) {
  const wishlist = useToggleWishlist();
  const liked = wishlist.isLiked(product._id);
  return (
    <View style={{ flexDirection: "row", gap: spacing.sm }}>
      <IconButton icon="share-social-outline" size={38} accessibilityLabel="Share" onPress={() => Share.share({ message: `${product.name} — check it out!` })} />
      <IconButton
        icon={liked ? "heart" : "heart-outline"}
        color={liked ? colors.danger : colors.text}
        size={38}
        accessibilityLabel={liked ? "Remove from wishlist" : "Save to wishlist"}
        onPress={() => wishlist.toggle(product._id)}
      />
    </View>
  );
}
