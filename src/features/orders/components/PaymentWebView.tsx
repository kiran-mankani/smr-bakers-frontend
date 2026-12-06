import { useMemo, useRef } from "react";
import { ActivityIndicator, View } from "react-native";
import { WebView, type WebViewNavigation } from "react-native-webview";
import { PAYMENT_RESULT_PATH } from "@/config/env";
import { colors } from "@/theme";
import type { PaymentRequest } from "@/types/api";

/* =====================================================================
   JazzCash / Easypaisa use hosted checkout: the backend returns
   { actionUrl, fields } that must be POSTed as an HTML form. We render
   that auto-submitting form inside a WebView, then catch the backend's
   final redirect to CLIENT_URL/payment/result?orderId=…&status=… and
   hand control back to the app.
   ===================================================================== */

const escapeHtml = (s: string) =>
  String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const buildFormHtml = ({ actionUrl, method, fields }: PaymentRequest) => `<!doctype html>
<html><head><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="font-family:-apple-system,Roboto,sans-serif;display:flex;align-items:center;justify-content:center;height:90vh;color:#4B5563">
  <p>Opening secure payment page…</p>
  <form id="pay" method="${escapeHtml(method || "POST")}" action="${escapeHtml(actionUrl)}">
    ${Object.entries(fields)
      .map(([k, v]) => `<input type="hidden" name="${escapeHtml(k)}" value="${escapeHtml(v ?? "")}" />`)
      .join("\n    ")}
  </form>
  <script>document.getElementById("pay").submit();</script>
</body></html>`;

export type GatewayResult = { orderId?: string; status: "success" | "failed" | "pending" };

const parseResult = (url: string): GatewayResult | null => {
  if (!url.includes(PAYMENT_RESULT_PATH)) return null;
  const query = url.split("?")[1] ?? "";
  const params = Object.fromEntries(
    query.split("&").filter(Boolean).map((pair) => {
      const [k, v = ""] = pair.split("=");
      return [decodeURIComponent(k), decodeURIComponent(v.replace(/\+/g, " "))];
    })
  );
  const status = params.status === "success" || params.status === "failed" ? params.status : "pending";
  return { orderId: params.orderId || undefined, status };
};

export function PaymentWebView({ request, onResult }: { request: PaymentRequest; onResult: (r: GatewayResult) => void }) {
  const html = useMemo(() => buildFormHtml(request), [request]);
  const done = useRef(false);

  const check = (url?: string) => {
    if (done.current || !url) return false;
    const result = parseResult(url);
    if (result) {
      done.current = true;
      onResult(result);
      return true;
    }
    return false;
  };

  return (
    <WebView
      originWhitelist={["*"]}
      source={{ html, baseUrl: "" }}
      javaScriptEnabled
      domStorageEnabled
      startInLoadingState
      renderLoading={() => (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", position: "absolute", inset: 0 }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      )}
      // Intercept before loading the result page (CLIENT_URL may not even be reachable)
      onShouldStartLoadWithRequest={(req) => !check(req.url)}
      // Android doesn't always route server redirects through the hook above
      onNavigationStateChange={(nav: WebViewNavigation) => check(nav.url)}
      onError={(e) => check(e.nativeEvent.url)}
      onHttpError={(e) => check(e.nativeEvent.url)}
    />
  );
}
