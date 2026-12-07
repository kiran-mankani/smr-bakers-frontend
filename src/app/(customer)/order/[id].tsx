import { useState } from "react";
import { Pressable, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  AppText,
  Banner,
  Button,
  Card,
  ErrorView,
  LoadingView,
  OrderStatusBadge,
  PaymentStatusBadge,
  PromptSheet,
  Screen,
  toast,
} from "@/components/ui";
import { AddressBlock, OrderItemsCard, OrderProgress, OrderTotalsCard } from "@/features/orders/components/OrderDetailBlocks";
import { useCancelOrder, useOrder, useReorder } from "@/features/orders/hooks";
import { ReceiptCard } from "@/features/orders/components/ReceiptCard";
import { isReceiptAvailable, useDownloadReceipt } from "@/features/orders/receipt";
import { ordersApi } from "@/features/orders/api";
import { useCurrentUser } from "@/store/authStore";
import { getErrorMessage } from "@/api/client";
import { colors, spacing } from "@/theme";
import { formatDateTime } from "@/utils/format";
import { CUSTOMER_CANCELLABLE, PAYMENT_METHOD_META } from "@/utils/status";

export default function OrderDetailScreen() {
  const { id, placed } = useLocalSearchParams<{ id: string; placed?: string }>();
  const { data: order, isLoading, error, refetch, isRefetching } = useOrder(id);
  const cancel = useCancelOrder(id);
  const reorder = useReorder();
  const [cancelOpen, setCancelOpen] = useState(false);
  const user = useCurrentUser();
  const receipt = useDownloadReceipt(() => ordersApi.receipt(id));

  if (isLoading) return <LoadingView />;
  if (error || !order) return <ErrorView error={error} onRetry={refetch} />;

  const canCancel = CUSTOMER_CANCELLABLE.includes(order.orderStatus);
  const isOnline = order.payment.method !== "cod";
  const canPay =
    isOnline &&
    order.orderStatus === "pending" &&
    ["pending", "failed"].includes(order.payment.status) &&
    (!order.payment.expiresAt || new Date(order.payment.expiresAt) > new Date());
  const isClosed = order.orderStatus === "cancelled" || order.orderStatus === "returned";
  // Only offer "Order again" once the order is finished — on a just-placed order it
  // would copy the same items straight back into the cart that checkout just emptied
  const canReorder = isClosed || order.orderStatus === "delivered";

  const doReorder = () =>
    reorder.mutate(order._id, {
      onSuccess: ({ skipped }) => {
        toast.success(skipped.length ? `Added to cart (${skipped.length} item(s) unavailable)` : "Items added to cart");
        router.navigate("/cart");
      },
      onError: (e) => toast.error(getErrorMessage(e)),
    });

  return (
    <Screen scroll refreshing={isRefetching} onRefresh={refetch} contentStyle={{ gap: spacing.md }}>
      {placed === "1" && (
        <Card style={{ alignItems: "center", backgroundColor: colors.successSoft, gap: spacing.xs }} elevated={false}>
          <Ionicons name="checkmark-circle" size={48} color={colors.success} />
          <AppText variant="h2">Order placed!</AppText>
          <AppText muted align="center">
            Thank you for shopping with us. We’ll notify you as your order moves along.
          </AppText>
        </Card>
      )}

      {/* Just placed: show the full receipt right away */}
      {placed === "1" && (
        <ReceiptCard
          order={order}
          customer={user}
          available={isReceiptAvailable(order)}
          downloading={receipt.isPending}
          onDownload={() => receipt.mutate()}
        />
      )}

      <Card style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
          <View style={{ flex: 1 }}>
            <AppText variant="h2">#{order.orderNumber}</AppText>
            <AppText variant="small" muted>
              Placed {formatDateTime(order.createdAt)}
            </AppText>
          </View>
          <OrderStatusBadge status={order.orderStatus} />
        </View>
        {isClosed && !!order.cancelReason && <Banner tone="danger" message={`Reason: ${order.cancelReason}`} />}
      </Card>

      {canPay && (
        <Banner
          tone="warning"
          title="Payment pending"
          message={`Complete your payment${order.payment.expiresAt ? ` before ${formatDateTime(order.payment.expiresAt)}` : ""} or the order will be cancelled automatically.`}
        />
      )}
      {canPay && <Button title="Pay now" icon="lock-closed" onPress={() => router.push({ pathname: "/payment", params: { orderId: order._id } })} />}

      {!isClosed && (
        <Card>
          <AppText variant="h3" style={{ marginBottom: spacing.lg }}>
            Order status
          </AppText>
          <OrderProgress status={order.orderStatus} history={order.statusHistory} />
        </Card>
      )}

      <OrderItemsCard
        order={order}
        footer={(i) =>
          order.orderStatus === "delivered" && !order.items[i].isReviewed ? (
            <Pressable onPress={() => router.push(`/product/${order.items[i].productId}`)} hitSlop={6}>
              <AppText variant="smallBold" color={colors.primary} style={{ marginTop: 4 }}>
                ★ Rate this product
              </AppText>
            </Pressable>
          ) : null
        }
      />

      <Card style={{ gap: spacing.md }}>
        <AppText variant="h3">Delivery address</AppText>
        <AddressBlock address={order.shippingAddress} />
        {!!order.customerNote && (
          <AppText variant="small" muted>
            Note: {order.customerNote}
          </AppText>
        )}
      </Card>

      <Card style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <View style={{ flexDirection: "row", gap: spacing.sm, alignItems: "center" }}>
            <Ionicons name={PAYMENT_METHOD_META[order.payment.method].icon} size={20} color={colors.primary} />
            <AppText variant="bodyBold">{PAYMENT_METHOD_META[order.payment.method].label}</AppText>
          </View>
          <PaymentStatusBadge status={order.payment.status} />
        </View>
        {!!order.payment.transactionId && (
          <AppText variant="small" muted>
            Transaction ID: {order.payment.transactionId}
          </AppText>
        )}
      </Card>

      <OrderTotalsCard order={order} />

      {placed !== "1" && (
        <Card style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
          <Ionicons name="document-text-outline" size={24} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <AppText variant="bodyBold">Receipt</AppText>
            <AppText variant="small" muted>
              {isReceiptAvailable(order)
                ? order.orderStatus === "cancelled"
                  ? "PDF marked as cancelled"
                  : "PDF with your items, discounts and total"
                : "Ready once the payment is complete"}
            </AppText>
          </View>
          {isReceiptAvailable(order) && (
            <Button title="Download" icon="download-outline" size="sm" variant="secondary" fullWidth={false} loading={receipt.isPending} onPress={() => receipt.mutate()} />
          )}
        </Card>
      )}

      <View style={{ gap: spacing.md, marginTop: spacing.sm }}>
        {canReorder && <Button title="Order again" icon="repeat" variant="secondary" onPress={doReorder} loading={reorder.isPending} />}
        {canCancel && <Button title="Cancel order" variant="danger" icon="close-circle-outline" onPress={() => setCancelOpen(true)} />}
      </View>

      <PromptSheet
        visible={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel this order?"
        message={order.payment.status === "paid" ? "Your payment will be refunded after cancellation." : "Tell us why (optional) — it helps us improve."}
        placeholder="e.g. Ordered by mistake"
        confirmLabel="Yes, cancel order"
        destructive
        loading={cancel.isPending}
        onSubmit={(reason) =>
          cancel.mutate(reason || undefined, {
            onSuccess: () => {
              setCancelOpen(false);
              toast.success("Order cancelled");
            },
            onError: (e) => toast.error(getErrorMessage(e)),
          })
        }
      />
    </Screen>
  );
}
