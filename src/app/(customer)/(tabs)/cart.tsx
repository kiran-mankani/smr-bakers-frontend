import { useLayoutEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { router, useNavigation } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AppText, Banner, Button, Card, confirm, Divider, EmptyState, ErrorView, ListSkeleton, Screen, TextField } from "@/components/ui";
import { SignInPrompt } from "@/components/common/SignInPrompt";
import { CartLineItem } from "@/features/cart/components/CartLineItem";
import { FreeDeliveryProgress, PriceSummaryCard } from "@/features/cart/components/PriceSummaryCard";
import { useApplyCoupon, useCart, useClearCart, useFixCartIssues, useRemoveCoupon } from "@/features/cart/hooks";
import { getErrorMessage } from "@/api/client";
import { useIsAuthenticated } from "@/store/authStore";
import { colors, spacing } from "@/theme";
import { formatPrice } from "@/utils/format";
import type { Cart } from "@/types/api";

export default function CartScreen() {
  const isAuthed = useIsAuthenticated();
  const cart = useCart();
  const { mutate: clearCart } = useClearCart();
  const fixIssues = useFixCartIssues();
  const navigation = useNavigation();
  const hasItems = !!cart.data?.items.length;

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: hasItems
        ? () => (
            <Pressable
              hitSlop={10}
              style={{ marginRight: spacing.lg }}
              onPress={() =>
                confirm({
                  title: "Clear cart?",
                  message: "All items will be removed from your cart.",
                  confirmText: "Clear",
                  icon: "cart-outline",
                  onConfirm: () => clearCart(),
                })
              }
            >
              <AppText variant="smallBold" color={colors.danger}>
                Clear
              </AppText>
            </Pressable>
          )
        : undefined,
    });
  }, [navigation, hasItems, clearCart]);

  if (!isAuthed) return <SignInPrompt icon="cart-outline" title="Your cart is waiting" message="Sign in to add items and check out." />;
  if (cart.isLoading) return <ListSkeleton />;
  if (cart.error) return <ErrorView error={cart.error} onRetry={cart.refetch} />;

  const data = cart.data!;
  if (!data.items.length) {
    return (
      <EmptyState
        icon="cart-outline"
        title="Your cart is empty"
        message="Browse fresh bakes & sweets and add your favourites."
        actionLabel="Start shopping"
        onAction={() => router.navigate("/")}
      />
    );
  }

  const issueFor = (productId: string) => data.issues.find((i) => String(i.productId) === String(productId));
  const belowMinimum = data.itemsTotal < data.minOrderAmount;

  return (
    <Screen
      scroll
      refreshing={cart.isRefetching}
      onRefresh={cart.refetch}
      contentStyle={{ gap: spacing.md }}
      footer={
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <AppText variant="caption" muted>
              Total
            </AppText>
            <AppText variant="h2">{formatPrice(data.total)}</AppText>
          </View>
          <Button
            title="Checkout"
            iconRight="arrow-forward"
            size="lg"
            fullWidth={false}
            style={{ flex: 1.4 }}
            disabled={!data.canCheckout}
            onPress={() => router.push("/checkout")}
          />
        </View>
      }
    >
      {data.issues.length > 0 && (
        <Banner
          tone="warning"
          title="Some items need attention"
          message="Sold-out items will be removed and quantities lowered to what's in stock."
          action={
            <Button
              title="Fix all & continue"
              icon="checkmark-done"
              size="sm"
              fullWidth={false}
              loading={fixIssues.isPending}
              onPress={() => fixIssues.mutate(data)}
              style={{ alignSelf: "flex-start", marginTop: spacing.sm }}
            />
          }
        />
      )}
      {belowMinimum && (
        <Banner
          tone="info"
          message={`Minimum order is ${formatPrice(data.minOrderAmount)}. Add ${formatPrice(data.minOrderAmount - data.itemsTotal)} more to check out.`}
        />
      )}

      <FreeDeliveryProgress summary={data} />

      <Card style={{ paddingVertical: spacing.xs }}>
        {data.items.map((line, i) => (
          <View key={line.productId}>
            {i > 0 && <Divider />}
            <CartLineItem line={line} issue={issueFor(line.productId)} />
          </View>
        ))}
        <Pressable onPress={() => router.navigate("/")} style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: spacing.md }}>
          <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
          <AppText variant="bodyBold" color={colors.primary}>
            Add more items
          </AppText>
        </Pressable>
      </Card>

      <CouponCard cart={data} />
      <PriceSummaryCard summary={data} />
    </Screen>
  );
}

function CouponCard({ cart }: { cart: Cart }) {
  const [code, setCode] = useState("");
  const apply = useApplyCoupon();
  const remove = useRemoveCoupon();
  const applied = cart.couponCode && !cart.couponError;

  return (
    <Card>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, marginBottom: spacing.md }}>
        <Ionicons name="pricetag" size={18} color={colors.accent} />
        <AppText variant="h3">Coupon</AppText>
      </View>
      {applied ? (
        <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: colors.successSoft, padding: spacing.md, borderRadius: 12 }}>
          <View style={{ flex: 1 }}>
            <AppText variant="bodyBold" color={colors.success}>
              {cart.couponCode} applied
            </AppText>
            <AppText variant="small">You saved {formatPrice(cart.couponDiscount)}</AppText>
          </View>
          <Button title="Remove" variant="danger" size="sm" fullWidth={false} loading={remove.isPending} onPress={() => remove.mutate()} />
        </View>
      ) : (
        <>
          {!!cart.couponError && <Banner tone="warning" message={`${cart.couponCode}: ${cart.couponError}`} style={{ marginBottom: spacing.md }} />}
          <View style={{ flexDirection: "row", gap: spacing.sm, alignItems: "flex-start" }}>
            <View style={{ flex: 1 }}>
              <TextField
                placeholder="Enter coupon code"
                autoCapitalize="characters"
                value={code}
                onChangeText={(t) => setCode(t.toUpperCase())}
                error={apply.error ? getErrorMessage(apply.error) : undefined}
              />
            </View>
            <Button
              title="Apply"
              fullWidth={false}
              disabled={code.trim().length < 3}
              loading={apply.isPending}
              onPress={() => apply.mutate(code.trim(), { onSuccess: () => setCode("") })}
              style={{ height: 50 }}
            />
          </View>
        </>
      )}
    </Card>
  );
}
