import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AppImage, AppText, Banner, Button, Card, ErrorView, LoadingView, Screen, TextField } from "@/components/ui";
import { AddressCard } from "@/features/account/components/AddressCard";
import { useAddresses } from "@/features/account/hooks";
import { PriceSummaryCard } from "@/features/cart/components/PriceSummaryCard";
import { useCheckoutSummary, usePendingPayment, usePlaceOrder } from "@/features/orders/hooks";
import { getErrorMessage } from "@/api/client";
import { colors, radius, spacing } from "@/theme";
import { formatPrice } from "@/utils/format";
import { PAYMENT_METHOD_META } from "@/utils/status";
import type { PaymentMethod } from "@/types/api";

export default function CheckoutScreen() {
  const summary = useCheckoutSummary();
  const addresses = useAddresses();
  const placeOrder = usePlaceOrder();
  const setPendingPayment = usePendingPayment((s) => s.set);

  const [pickedAddressId, setAddressId] = useState<string>();
  const [pickedMethod, setMethod] = useState<PaymentMethod>("cod");
  const [note, setNote] = useState("");

  // Derived selections: fall back to the default address / first usable method
  const list = addresses.data ?? [];
  const addressId = list.some((a) => a._id === pickedAddressId)
    ? pickedAddressId
    : (list.find((a) => a.isDefault) ?? list[0])?._id;
  const methods = summary.data?.paymentMethods ?? [];
  const method: PaymentMethod = methods.some((m) => m.method === pickedMethod && m.enabled)
    ? pickedMethod
    : (methods.find((m) => m.enabled)?.method ?? pickedMethod);

  if (summary.isLoading || addresses.isLoading) return <LoadingView label="Preparing checkout…" />;
  if (summary.error) return <ErrorView error={summary.error} onRetry={summary.refetch} />;
  const data = summary.data!;

  const submit = () => {
    if (!addressId) return;
    placeOrder.mutate(
      { paymentMethod: method, addressId, customerNote: note.trim() || undefined },
      {
        onSuccess: ({ order, paymentRequest }) => {
          if (method === "cod") {
            router.replace({ pathname: "/order/[id]", params: { id: order._id, placed: "1" } });
          } else {
            setPendingPayment(paymentRequest);
            router.replace({ pathname: "/payment", params: { orderId: order._id } });
          }
        },
        onError: () => summary.refetch(),
      }
    );
  };

  const canPlace = !!addressId && data.issues.length === 0 && data.itemsTotal >= data.minOrderAmount;

  return (
    <Screen
      scroll
      contentStyle={{ gap: spacing.md }}
      footer={
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <AppText variant="caption" muted>
              To pay
            </AppText>
            <AppText variant="h2">{formatPrice(data.total)}</AppText>
          </View>
          <Button
            title={method === "cod" ? "Place order" : "Pay now"}
            icon={method === "cod" ? "checkmark-circle" : "lock-closed"}
            size="lg"
            fullWidth={false}
            style={{ flex: 1.4 }}
            disabled={!canPlace}
            loading={placeOrder.isPending}
            onPress={submit}
          />
        </View>
      }
    >
      {!!placeOrder.error && <Banner tone="danger" title="Couldn't place your order" message={getErrorMessage(placeOrder.error)} />}
      {data.issues.map((i) => (
        <Banner key={String(i.productId)} tone="warning" message={i.message} />
      ))}

      {/* Address */}
      <Card style={{ gap: spacing.md }}>
        <View style={styles.sectionTitle}>
          <AppText variant="h3">Delivery address</AppText>
          <Pressable onPress={() => router.push("/addresses/edit")} hitSlop={8}>
            <AppText variant="smallBold" color={colors.primary}>
              + Add new
            </AppText>
          </Pressable>
        </View>
        {addresses.data?.length ? (
          addresses.data.map((a) => <AddressCard key={a._id} address={a} selected={a._id === addressId} onPress={() => setAddressId(a._id)} />)
        ) : (
          <Pressable onPress={() => router.push("/addresses/edit")} style={styles.addAddress}>
            <Ionicons name="add-circle-outline" size={24} color={colors.primary} />
            <AppText variant="bodyBold" color={colors.primary}>
              Add a delivery address
            </AppText>
          </Pressable>
        )}
      </Card>

      {/* Payment */}
      <Card style={{ gap: spacing.md }}>
        <AppText variant="h3">Payment method</AppText>
        {data.paymentMethods.map((m) => {
          const meta = PAYMENT_METHOD_META[m.method];
          const selected = m.method === method;
          const reason =
            !m.enabled && m.method === "cod" && m.maxAmount
              ? `Available for orders up to ${formatPrice(m.maxAmount)}`
              : !m.enabled
                ? "Currently unavailable"
                : meta.hint;
          return (
            <Pressable
              key={m.method}
              disabled={!m.enabled}
              onPress={() => setMethod(m.method)}
              style={[styles.method, selected && styles.methodSelected, !m.enabled && { opacity: 0.5 }]}
            >
              <View style={[styles.methodIcon, selected && { backgroundColor: colors.surface }]}>
                <Ionicons name={meta.icon} size={22} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="bodyBold">{m.label}</AppText>
                <AppText variant="small" muted>
                  {reason}
                </AppText>
              </View>
              <Ionicons name={selected ? "radio-button-on" : "radio-button-off"} size={22} color={selected ? colors.primary : colors.textMuted} />
            </Pressable>
          );
        })}
      </Card>

      {/* Items preview */}
      <Card>
        <AppText variant="h3" style={{ marginBottom: spacing.md }}>
          {data.count} item{data.count === 1 ? "" : "s"}
        </AppText>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          {data.items.map((l) => (
            <View key={l.productId}>
              <AppImage uri={l.image} style={styles.thumb} />
              <View style={styles.qtyBadge}>
                <AppText variant="caption" color={colors.textInverse} style={{ fontWeight: "700" }}>
                  ×{l.quantity}
                </AppText>
              </View>
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <TextField
          label="Note for the rider (optional)"
          placeholder="e.g. Ring the bell, leave at the gate"
          multiline
          maxLength={300}
          value={note}
          onChangeText={setNote}
          style={{ minHeight: 64 }}
        />
      </Card>

      <PriceSummaryCard summary={data} />

      {method !== "cod" && (
        <Banner tone="info" icon="lock-closed" message="You'll be taken to a secure payment page to complete the payment." />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  addAddress: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.primary,
    justifyContent: "center",
  },
  method: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  methodSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  methodIcon: { width: 44, height: 44, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  thumb: { width: 56, height: 56, borderRadius: radius.sm },
  qtyBadge: {
    position: "absolute",
    right: -4,
    top: -4,
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingHorizontal: 5,
    minWidth: 20,
    alignItems: "center",
  },
});
