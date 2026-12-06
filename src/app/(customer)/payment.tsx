import { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AppText, Button, LoadingView, Screen, confirm } from "@/components/ui";
import { PaymentWebView, type GatewayResult } from "@/features/orders/components/PaymentWebView";
import { fetchPaymentStatus, useInitiatePayment, usePendingPayment } from "@/features/orders/hooks";
import { queryClient, queryKeys } from "@/api/queryClient";
import { getErrorMessage } from "@/api/client";
import { colors, spacing } from "@/theme";
import type { PaymentRequest } from "@/types/api";

type Phase = "starting" | "paying" | "verifying" | "success" | "failed" | "pending";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function PaymentScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const navigation = useNavigation();
  const { mutate: initiate, isPending: initiating } = useInitiatePayment();

  // Use the gateway payload handed over by checkout, if it's for this order
  const [handedOver] = useState(() => {
    const r = usePendingPayment.getState().request;
    return r && String(r.orderId) === String(orderId) ? r : null;
  });
  const [request, setRequest] = useState<PaymentRequest | null>(handedOver);
  const [phase, setPhase] = useState<Phase>(handedOver ? "paying" : "starting");
  const [error, setError] = useState<string>();
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const requestPayment = useCallback(
    () =>
      initiate(orderId, {
        onSuccess: (r) => {
          setRequest(r);
          setPhase("paying");
        },
        onError: (e) => {
          setError(getErrorMessage(e));
          setPhase("failed");
        },
      }),
    [initiate, orderId]
  );

  const retry = () => {
    setError(undefined);
    setPhase("starting");
    requestPayment();
  };

  // Opened from "Pay now" on an order (nothing handed over) → start a payment
  useEffect(() => {
    usePendingPayment.getState().set(null);
    if (!handedOver) requestPayment();
  }, [handedOver, requestPayment]);

  // Confirm before leaving mid-payment
  useEffect(
    () =>
      navigation.addListener("beforeRemove", (e) => {
        if (phaseRef.current !== "paying") return;
        e.preventDefault();
        confirm({
          title: "Leave payment?",
          message: "Your order is saved — you can pay later from My Orders before it expires.",
          confirmText: "Leave",
          cancelText: "Stay",
          icon: "exit-outline",
          onConfirm: () => navigation.dispatch(e.data.action),
        });
      }),
    [navigation]
  );

  /* Gateway says done → confirm with our backend (source of truth) */
  const verify = async (gateway: GatewayResult) => {
    setPhase("verifying");
    for (let i = 0; i < 6; i++) {
      try {
        const s = await fetchPaymentStatus(orderId);
        if (s.payment.status === "paid") return finish("success");
        if (s.payment.status === "failed" || s.orderStatus === "cancelled") {
          setError(s.payment.failureReason || undefined);
          return finish("failed");
        }
      } catch {
        /* keep polling */
      }
      await sleep(2500);
    }
    finish(gateway.status === "failed" ? "failed" : "pending");
  };

  const finish = (p: Phase) => {
    setPhase(p);
    queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
  };

  const viewOrder = () => router.replace({ pathname: "/order/[id]", params: { id: orderId } });

  if (phase === "starting") return <LoadingView label="Connecting to payment gateway…" />;
  if (phase === "paying" && request) return <PaymentWebView request={request} onResult={verify} />;
  if (phase === "verifying") return <LoadingView label="Confirming your payment…" />;

  const view = {
    success: { icon: "checkmark-circle" as const, color: colors.success, bg: colors.successSoft, title: "Payment successful!", msg: "Your order is confirmed and on its way to being packed." },
    failed: { icon: "close-circle" as const, color: colors.danger, bg: colors.dangerSoft, title: "Payment failed", msg: error ?? "The payment didn't go through. No money was taken — you can try again." },
    pending: { icon: "time" as const, color: colors.warning, bg: colors.warningSoft, title: "Payment processing", msg: "We're waiting for the gateway to confirm. Check your order in a few minutes." },
  }[phase as "success" | "failed" | "pending"];

  return (
    <Screen contentStyle={styles.center}>
      <View style={[styles.circle, { backgroundColor: view.bg }]}>
        <Ionicons name={view.icon} size={64} color={view.color} />
      </View>
      <AppText variant="h1" align="center" style={{ marginTop: spacing.xl }}>
        {view.title}
      </AppText>
      <AppText muted align="center" style={{ marginTop: spacing.sm, maxWidth: 320 }}>
        {view.msg}
      </AppText>
      <View style={{ alignSelf: "stretch", gap: spacing.md, marginTop: spacing.xxxl }}>
        {phase === "failed" && <Button title="Try again" icon="refresh" onPress={retry} loading={initiating} />}
        <Button title="View order" variant={phase === "failed" ? "outline" : "primary"} onPress={viewOrder} />
        <Button title="Continue shopping" variant="ghost" onPress={() => router.dismissTo("/")} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  circle: { width: 120, height: 120, borderRadius: 60, alignItems: "center", justifyContent: "center" },
});
