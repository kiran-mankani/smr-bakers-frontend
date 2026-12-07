import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AppImage, AppText, Button, QuantityStepper } from "@/components/ui";
import { colors, radius, spacing } from "@/theme";
import { formatPrice, formatUnit } from "@/utils/format";
import { PriceTag } from "@/features/catalog/components/PriceTag";
import type { CartIssue, CartLine } from "@/types/api";
import { useRemoveCartItem, useUpdateCartItem } from "../hooks";

export function CartLineItem({ line, issue }: { line: CartLine; issue?: CartIssue }) {
  const update = useUpdateCartItem();
  const remove = useRemoveCartItem();
  const busy = update.isPending || remove.isPending;

  /* Show the new quantity at once and save it in the background.
     Quick taps are combined into one request; if saving fails, the
     server's quantity comes back (and the error toast explains why). */
  const [pendingQty, setPendingQty] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef<number | null>(null);
  const qty = pendingQty ?? line.quantity;

  const changeQty = (q: number) => {
    setPendingQty(q);
    latest.current = q;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = null;
      update.mutate(
        { productId: line.productId, quantity: q },
        // Only clear if no newer tap is waiting to be saved
        { onSettled: () => latest.current === q && !timer.current && setPendingQty(null) }
      );
    }, 400);
  };

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const maxQty = Math.min(line.stock, line.maxOrderQuantity);
  const max = Math.max(1, maxQty);

  // Can't be bought at all → only "Remove" makes sense. Too many in cart → offer the fix.
  const blocked = issue?.code === "OUT_OF_STOCK" || issue?.code === "UNAVAILABLE" || issue?.code === "REMOVED";
  const tooMany = (issue?.code === "INSUFFICIENT_STOCK" || issue?.code === "MAX_QTY") && maxQty > 0;

  return (
    <View style={styles.row}>
      <Pressable onPress={() => router.push(`/product/${line.productId}`)}>
        <AppImage uri={line.image} style={[styles.image, blocked && { opacity: 0.45 }]} />
        {blocked && (
          <View style={styles.imageTag}>
            <AppText variant="caption" color={colors.textInverse} style={{ fontWeight: "700" }}>
              Sold out
            </AppText>
          </View>
        )}
      </Pressable>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="bodyBold" numberOfLines={2} color={blocked ? colors.textSecondary : colors.text}>
          {line.name}
        </AppText>
        <AppText variant="small" color={colors.textMuted}>
          {formatUnit(line.unit, line.unitValue)}
        </AppText>
        {!!issue && (
          <View style={styles.issue}>
            <Ionicons name="alert-circle" size={14} color={colors.danger} />
            <AppText variant="small" color={colors.danger} style={{ flex: 1 }}>
              {issue.message}
            </AppText>
          </View>
        )}
        <View style={styles.bottom}>
          <View style={{ flex: 1 }}>
            <PriceTag price={line.price} finalPrice={line.finalPrice} size="sm" />
            {qty > 1 && !blocked && (
              <AppText variant="caption" color={colors.textMuted}>
                Total {formatPrice(pendingQty === null ? line.lineTotal : line.finalPrice * qty)}
              </AppText>
            )}
          </View>
          {blocked ? (
            <Button
              title="Remove"
              icon="trash-outline"
              variant="danger"
              size="sm"
              fullWidth={false}
              loading={remove.isPending}
              onPress={() => remove.mutate(line.productId)}
            />
          ) : (
            <QuantityStepper
              size="sm"
              value={qty}
              max={max}
              loading={remove.isPending}
              onChange={changeQty}
              onRemove={() => remove.mutate(line.productId)}
            />
          )}
        </View>
        {tooMany && (
          <Pressable
            onPress={() => update.mutate({ productId: line.productId, quantity: maxQty })}
            disabled={busy}
            hitSlop={6}
            style={styles.fixLink}
          >
            <AppText variant="smallBold" color={colors.primary}>
              Update quantity to {maxQty}
            </AppText>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing.md, paddingVertical: spacing.md },
  image: { width: 76, height: 76, borderRadius: radius.md },
  imageTag: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingVertical: 2,
    alignItems: "center",
    backgroundColor: "rgba(17,24,39,0.7)",
    borderBottomLeftRadius: radius.md,
    borderBottomRightRadius: radius.md,
  },
  issue: { flexDirection: "row", alignItems: "center", gap: 4 },
  bottom: { flexDirection: "row", alignItems: "flex-end", marginTop: spacing.xs },
  fixLink: { alignSelf: "flex-start", marginTop: spacing.xs },
});
