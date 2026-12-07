import { Linking, Platform } from "react-native";
import { useMutation } from "@tanstack/react-query";
import { toast } from "@/components/ui";
import { getErrorMessage } from "@/api/client";
import type { Order, ReceiptLink } from "@/types/api";

/* Same rule as the backend: COD orders always, online orders once paid */
export const isReceiptAvailable = (order: Pick<Order, "payment">) =>
  order.payment.method === "cod" || ["paid", "refund_pending", "refunded"].includes(order.payment.status);

/* The backend returns a short-lived signed link that downloads the PDF.
   Web: navigate to it (the file downloads, the page stays).
   Phone: hand it to the browser, which downloads / opens the PDF. */
const openReceipt = async ({ url }: ReceiptLink) => {
  if (Platform.OS === "web") {
    window.location.href = url;
    return;
  }
  await Linking.openURL(url);
};

export const useDownloadReceipt = (fetchLink: () => Promise<ReceiptLink>) =>
  useMutation({
    mutationFn: async () => openReceipt(await fetchLink()),
    onError: (e) => toast.error(getErrorMessage(e)),
  });
