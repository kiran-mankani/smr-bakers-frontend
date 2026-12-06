import type { Ionicons } from "@expo/vector-icons";
import { colors } from "@/theme";
import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/types/api";

type IconName = keyof typeof Ionicons.glyphMap;

interface StatusMeta {
  label: string;
  color: string;
  background: string;
  icon: IconName;
}

export const ORDER_STATUS_META: Record<OrderStatus, StatusMeta> = {
  pending: { label: "Pending", color: colors.warning, background: colors.warningSoft, icon: "time-outline" },
  confirmed: { label: "Confirmed", color: colors.info, background: colors.infoSoft, icon: "checkmark-circle-outline" },
  packed: { label: "Packed", color: colors.purple, background: colors.purpleSoft, icon: "cube-outline" },
  out_for_delivery: { label: "Out for delivery", color: colors.accent, background: colors.accentSoft, icon: "bicycle-outline" },
  delivered: { label: "Delivered", color: colors.success, background: colors.successSoft, icon: "home-outline" },
  cancelled: { label: "Cancelled", color: colors.danger, background: colors.dangerSoft, icon: "close-circle-outline" },
  returned: { label: "Returned", color: colors.textSecondary, background: colors.surfaceMuted, icon: "return-down-back-outline" },
};

export const PAYMENT_STATUS_META: Record<PaymentStatus, StatusMeta> = {
  pending: { label: "Unpaid", color: colors.warning, background: colors.warningSoft, icon: "hourglass-outline" },
  paid: { label: "Paid", color: colors.success, background: colors.successSoft, icon: "checkmark-done-outline" },
  failed: { label: "Failed", color: colors.danger, background: colors.dangerSoft, icon: "alert-circle-outline" },
  refund_pending: { label: "Refund pending", color: colors.purple, background: colors.purpleSoft, icon: "refresh-outline" },
  refunded: { label: "Refunded", color: colors.textSecondary, background: colors.surfaceMuted, icon: "arrow-undo-outline" },
};

export const PAYMENT_METHOD_META: Record<PaymentMethod, { label: string; icon: IconName; hint: string }> = {
  cod: { label: "Cash on Delivery", icon: "cash-outline", hint: "Pay when your order arrives" },
  jazzcash: { label: "JazzCash", icon: "phone-portrait-outline", hint: "Mobile wallet or card via JazzCash" },
  easypaisa: { label: "Easypaisa", icon: "wallet-outline", hint: "Mobile wallet or card via Easypaisa" },
};

/* Happy-path steps for the customer's progress tracker */
export const ORDER_PROGRESS: OrderStatus[] = ["pending", "confirmed", "packed", "out_for_delivery", "delivered"];

export const CUSTOMER_CANCELLABLE: OrderStatus[] = ["pending", "confirmed"];

export const ORDER_FILTERS: { label: string; value: OrderStatus | "" }[] = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Packed", value: "packed" },
  { label: "On the way", value: "out_for_delivery" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
  { label: "Returned", value: "returned" },
];

/* Human label for statusHistory entries like "payment_paid" */
export const historyLabel = (status: string) => {
  if (status in ORDER_STATUS_META) return ORDER_STATUS_META[status as OrderStatus].label;
  if (status.startsWith("payment_")) {
    const p = status.slice(8) as PaymentStatus;
    return `Payment: ${PAYMENT_STATUS_META[p]?.label ?? p}`;
  }
  return status.replace(/_/g, " ");
};

/* Verb for admin action buttons */
export const TRANSITION_ACTION: Record<OrderStatus, string> = {
  pending: "Mark pending",
  confirmed: "Confirm order",
  packed: "Mark packed",
  out_for_delivery: "Send for delivery",
  delivered: "Mark delivered",
  cancelled: "Cancel order",
  returned: "Mark returned",
};
