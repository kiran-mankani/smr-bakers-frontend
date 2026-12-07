import { useState } from "react";
import { Linking, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  AppText,
  Banner,
  Button,
  Card,
  Divider,
  ErrorView,
  LoadingView,
  OrderStatusBadge,
  PaymentStatusBadge,
  PromptSheet,
  Row,
  Screen,
  TextField,
  confirm,
} from "@/components/ui";
import { AddressBlock, OrderItemsCard, OrderTotalsCard, StatusHistory } from "@/features/orders/components/OrderDetailBlocks";
import {
  useAdminOrder,
  useDeleteOrder,
  useRecheckPayment,
  useSaveOrderNote,
  useUpdateOrderStatus,
  useUpdatePaymentStatus,
} from "@/features/admin/hooks";
import { colors, spacing } from "@/theme";
import { formatDateTime, formatPrice } from "@/utils/format";
import { PAYMENT_METHOD_META, TRANSITION_ACTION } from "@/utils/status";
import type { OrderStatus } from "@/types/api";
import { adminApi } from "@/features/admin/api";
import { isReceiptAvailable, useDownloadReceipt } from "@/features/orders/receipt";

export default function AdminOrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: order, isLoading, error, refetch, isRefetching } = useAdminOrder(id);
  const updateStatus = useUpdateOrderStatus(id);
  const updatePayment = useUpdatePaymentStatus(id);
  const recheck = useRecheckPayment(id);
  const saveNote = useSaveOrderNote(id);
  const deleteOrder = useDeleteOrder();
  const receipt = useDownloadReceipt(() => adminApi.orderReceipt(id));

  const [cancelOpen, setCancelOpen] = useState(false);
  const [note, setNote] = useState<string>();

  if (isLoading) return <LoadingView />;
  if (error || !order) return <ErrorView error={error} onRetry={refetch} />;

  const customer = typeof order.userId === "object" ? order.userId : null;
  const isOnline = order.payment.method !== "cod";
  const forward = order.allowedTransitions.filter((s) => s !== "cancelled");
  const canCancel = order.allowedTransitions.includes("cancelled");
  const awaitingPayment = isOnline && order.orderStatus === "pending" && order.payment.status !== "paid";

  const transition = (status: OrderStatus) => {
    if (status === "cancelled") return setCancelOpen(true);
    confirm({
      title: `${TRANSITION_ACTION[status]}?`,
      message: `Move order #${order.orderNumber} to "${status.replace(/_/g, " ")}".`,
      confirmText: TRANSITION_ACTION[status],
      cancelText: "Not now",
      destructive: false,
      icon: "arrow-forward-circle-outline",
      onConfirm: () => updateStatus.mutate({ status }),
    });
  };

  const paymentAction = (status: "paid" | "refund_pending" | "refunded", label: string) =>
    confirm({
      title: `${label}?`,
      message: `Order total ${formatPrice(order.total)}`,
      confirmText: "Confirm",
      destructive: false,
      icon: "cash-outline",
      onConfirm: () => updatePayment.mutate({ status }),
    });

  return (
    <Screen scroll refreshing={isRefetching} onRefresh={refetch} contentStyle={{ gap: spacing.md }}>
      {/* Summary */}
      <Card style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
          <View style={{ flex: 1 }}>
            <AppText variant="h2">#{order.orderNumber}</AppText>
            <AppText variant="small" muted>
              {formatDateTime(order.createdAt)}
            </AppText>
          </View>
          <OrderStatusBadge status={order.orderStatus} />
        </View>
        <AppText variant="display">{formatPrice(order.total)}</AppText>
        {!!order.cancelReason && <Banner tone="danger" message={`Cancelled by ${order.cancelledBy || "—"}: ${order.cancelReason}`} />}
      </Card>

      {/* Actions */}
      {(forward.length > 0 || canCancel) && (
        <Card style={{ gap: spacing.sm }}>
          <AppText variant="h3">Next step</AppText>
          {awaitingPayment && <Banner tone="warning" message="Online orders can be confirmed only after payment is received." />}
          {forward.map((s) => (
            <Button
              key={s}
              title={TRANSITION_ACTION[s]}
              icon="arrow-forward-circle"
              disabled={s === "confirmed" && awaitingPayment}
              loading={updateStatus.isPending && updateStatus.variables?.status === s}
              onPress={() => transition(s)}
            />
          ))}
          {canCancel && <Button title="Cancel order" variant="danger" icon="close-circle-outline" onPress={() => transition("cancelled")} />}
        </Card>
      )}

      {/* Customer */}
      <Card style={{ gap: spacing.md }}>
        <AppText variant="h3">Customer</AppText>
        {customer && (
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
            <View style={{ flex: 1 }}>
              <AppText variant="bodyBold">{customer.name}</AppText>
              <AppText variant="small" muted>
                {customer.email}
              </AppText>
            </View>
            <Button title="Profile" size="sm" variant="outline" fullWidth={false} onPress={() => router.push(`/admin/customer/${customer._id}`)} />
          </View>
        )}
        <Divider />
        <AddressBlock address={order.shippingAddress} callable />
        {order.shippingAddress.location?.lat != null && (
          <Button
            title="Open in Maps"
            icon="map-outline"
            variant="secondary"
            size="sm"
            onPress={() => Linking.openURL(`https://maps.google.com/?q=${order.shippingAddress.location!.lat},${order.shippingAddress.location!.lng}`)}
          />
        )}
        {!!order.customerNote && <Banner tone="info" icon="chatbubble-ellipses-outline" message={order.customerNote} />}
      </Card>

      <OrderItemsCard order={order} />
      <OrderTotalsCard order={order} />

      {/* Receipt PDF (also emailed to admins when the order came in) */}
      <Card style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
        <Ionicons name="document-text-outline" size={24} color={colors.primary} />
        <View style={{ flex: 1 }}>
          <AppText variant="bodyBold">Receipt</AppText>
          <AppText variant="small" muted>
            {isReceiptAvailable(order) ? (order.orderStatus === "cancelled" ? "PDF with CANCELLED stamp" : "PDF sent to customer and admins") : "Created once the online payment arrives"}
          </AppText>
        </View>
        {isReceiptAvailable(order) && (
          <Button title="Download" icon="download-outline" size="sm" variant="secondary" fullWidth={false} loading={receipt.isPending} onPress={() => receipt.mutate()} />
        )}
      </Card>

      {/* Payment */}
      <Card style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <View style={{ flexDirection: "row", gap: spacing.sm, alignItems: "center" }}>
            <Ionicons name={PAYMENT_METHOD_META[order.payment.method].icon} size={20} color={colors.primary} />
            <AppText variant="h3">{PAYMENT_METHOD_META[order.payment.method].label}</AppText>
          </View>
          <PaymentStatusBadge status={order.payment.status} />
        </View>
        {!!order.payment.transactionId && <Row label="Transaction ID" value={order.payment.transactionId} />}
        {!!order.payment.paidAt && <Row label="Paid at" value={formatDateTime(order.payment.paidAt)} />}
        {isOnline && <Row label="Attempts" value={String(order.payment.attempts)} />}
        {!!order.payment.failureReason && <Banner tone="danger" message={order.payment.failureReason} />}

        <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
          {["pending", "failed"].includes(order.payment.status) && order.orderStatus !== "cancelled" && (
            <Button title={isOnline ? "Mark as paid manually" : "Mark cash collected"} variant="secondary" icon="checkmark-done" onPress={() => paymentAction("paid", "Mark this order as paid?")} />
          )}
          {order.payment.status === "refund_pending" && (
            <Button title="Mark refund completed" variant="secondary" icon="arrow-undo" onPress={() => paymentAction("refunded", "Confirm refund sent to customer?")} />
          )}
          {order.payment.status === "paid" && ["cancelled", "returned"].includes(order.orderStatus) && (
            <Button title="Start refund" variant="outline" icon="refresh" onPress={() => paymentAction("refund_pending", "Mark refund as pending?")} />
          )}
          {isOnline && order.payment.status !== "paid" && (
            <Button title="Re-check with gateway" variant="outline" icon="sync" loading={recheck.isPending} onPress={() => recheck.mutate()} />
          )}
        </View>
      </Card>

      {/* Internal note */}
      <Card>
        <TextField
          label="Internal note (staff only)"
          placeholder="e.g. Customer asked to deliver after 6pm"
          multiline
          value={note ?? order.adminNote ?? ""}
          onChangeText={setNote}
          maxLength={1000}
        />
        <Button
          title="Save note"
          variant="secondary"
          size="sm"
          disabled={note === undefined || note === (order.adminNote ?? "")}
          loading={saveNote.isPending}
          onPress={() => saveNote.mutate(note ?? "", { onSuccess: () => setNote(undefined) })}
        />
      </Card>

      <Card>
        <AppText variant="h3" style={{ marginBottom: spacing.md }}>
          History
        </AppText>
        <StatusHistory history={order.statusHistory} />
      </Card>

      {["cancelled", "returned"].includes(order.orderStatus) && order.payment.status !== "refund_pending" && (
        <Button
          title="Delete order"
          variant="danger"
          icon="trash-outline"
          loading={deleteOrder.isPending}
          onPress={() =>
            confirm({
              title: "Delete order?",
              message: "This permanently removes the order record.",
              confirmText: "Delete",
              icon: "trash-outline",
              onConfirm: () => deleteOrder.mutate(order._id, { onSuccess: () => router.back() }),
            })
          }
        />
      )}

      <PromptSheet
        visible={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel order"
        message={`The reason is shown to the customer.${order.payment.status === "paid" ? " A refund will be marked as pending." : ""}`}
        placeholder="e.g. Item out of stock"
        confirmLabel="Cancel order"
        destructive
        required
        loading={updateStatus.isPending}
        onSubmit={(reason) => updateStatus.mutate({ status: "cancelled", cancelReason: reason }, { onSuccess: () => setCancelOpen(false) })}
      />
    </Screen>
  );
}
