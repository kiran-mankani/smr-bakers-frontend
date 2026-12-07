import { useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, View } from "react-native";
import { AppImage, AppText, Badge, Button, Chip, ChipGroup, EmptyState, ErrorView, ListSkeleton, Sheet, TextField } from "@/components/ui";
import { useAdjustStock, useInventoryLogs, useLowStock } from "@/features/admin/hooks";
import { flattenPages } from "@/features/catalog/hooks";
import { colors, radius, spacing, layout, pageContainer } from "@/theme";
import { formatDateTime } from "@/utils/format";
import type { InventoryLog, Product } from "@/types/api";

type Tab = "low" | "logs";
type Reason = "restock" | "adjustment" | "damage";

const REASON_LABEL: Record<InventoryLog["reason"], string> = {
  order: "Sold",
  order_cancelled: "Order cancelled",
  order_returned: "Returned",
  restock: "Restock",
  adjustment: "Adjustment",
  damage: "Damaged",
  initial: "Initial stock",
};

export default function InventoryScreen() {
  const [tab, setTab] = useState<Tab>("low");
  const [adjusting, setAdjusting] = useState<Product | null>(null);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ backgroundColor: colors.surface }}>
        <ChipGroup
          options={[
            { label: "Needs restock", value: "low" },
            { label: "Stock history", value: "logs" },
          ]}
          value={tab}
          onChange={setTab}
        />
      </View>
      {tab === "low" ? <LowStockList onAdjust={setAdjusting} /> : <LogsList />}
      <AdjustSheet product={adjusting} onClose={() => setAdjusting(null)} />
    </View>
  );
}

function LowStockList({ onAdjust }: { onAdjust: (p: Product) => void }) {
  const q = useLowStock();
  if (q.isLoading) return <ListSkeleton />;
  if (q.error) return <ErrorView error={q.error} onRetry={q.refetch} />;
  return (
    <FlatList
      data={q.data?.items ?? []}
      keyExtractor={(p) => p._id}
      contentContainerStyle={{ ...pageContainer(layout.readableWidth), padding: spacing.lg, gap: spacing.sm, flexGrow: 1 }}
      refreshing={q.isRefetching}
      onRefresh={q.refetch}
      ListEmptyComponent={<EmptyState icon="checkmark-done-circle-outline" title="All stocked up" message="No products are below their low-stock threshold." />}
      renderItem={({ item: p }) => (
        <View style={styles.row}>
          <AppImage uri={p.images?.[0]} style={styles.thumb} />
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="bodyBold" numberOfLines={1}>
              {p.name}
            </AppText>
            <Badge
              label={p.stock <= 0 ? "Out of stock" : `${p.stock} left · alert at ${p.lowStockThreshold}`}
              color={p.stock <= 0 ? colors.danger : colors.warning}
              background={p.stock <= 0 ? colors.dangerSoft : colors.warningSoft}
            />
          </View>
          <Button title="Restock" size="sm" fullWidth={false} onPress={() => onAdjust(p)} />
        </View>
      )}
    />
  );
}

function LogsList() {
  const q = useInventoryLogs();
  if (q.isLoading) return <ListSkeleton />;
  if (q.error) return <ErrorView error={q.error} onRetry={q.refetch} />;
  return (
    <FlatList
      data={flattenPages(q.data)}
      keyExtractor={(l) => l._id}
      contentContainerStyle={{ ...pageContainer(layout.readableWidth), padding: spacing.lg, gap: spacing.sm, flexGrow: 1 }}
      refreshing={q.isRefetching && !q.isFetchingNextPage}
      onRefresh={q.refetch}
      onEndReached={() => q.hasNextPage && !q.isFetchingNextPage && q.fetchNextPage()}
      ListFooterComponent={q.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : undefined}
      ListEmptyComponent={<EmptyState icon="time-outline" title="No stock movements yet" />}
      renderItem={({ item: l }) => (
        <View style={styles.row}>
          <View style={[styles.change, { backgroundColor: l.change >= 0 ? colors.successSoft : colors.dangerSoft }]}>
            <AppText variant="bodyBold" color={l.change >= 0 ? colors.success : colors.danger}>
              {l.change > 0 ? `+${l.change}` : l.change}
            </AppText>
          </View>
          <View style={{ flex: 1 }}>
            <AppText variant="bodyBold" numberOfLines={1}>
              {l.productId?.name ?? "Deleted product"}
            </AppText>
            <AppText variant="small" muted>
              {REASON_LABEL[l.reason]} · now {l.stockAfter}
              {l.performedBy ? ` · ${l.performedBy.name}` : ""}
            </AppText>
            {!!l.note && (
              <AppText variant="caption" color={colors.textMuted}>
                {l.note}
              </AppText>
            )}
          </View>
          <AppText variant="caption" color={colors.textMuted}>
            {formatDateTime(l.createdAt)}
          </AppText>
        </View>
      )}
    />
  );
}

function AdjustSheet({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const [reason, setReason] = useState<Reason>("restock");
  const [qty, setQty] = useState("");
  const [note, setNote] = useState("");
  const adjust = useAdjustStock();

  const amount = Math.abs(parseInt(qty, 10) || 0);
  const change = reason === "restock" ? amount : reason === "damage" ? -amount : parseInt(qty, 10) || 0;

  const close = () => {
    setQty("");
    setNote("");
    setReason("restock");
    onClose();
  };

  return (
    <Sheet visible={!!product} onClose={close} title={product ? `Adjust: ${product.name}` : ""}>
      <View style={{ paddingHorizontal: spacing.lg }}>
        <AppText muted style={{ marginBottom: spacing.md }}>
          Current stock: <AppText variant="bodyBold">{product?.stock}</AppText>
        </AppText>
        <View style={{ flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg }}>
          {(["restock", "damage", "adjustment"] as Reason[]).map((r) => (
            <Chip key={r} label={r === "restock" ? "Restock (+)" : r === "damage" ? "Damaged (−)" : "Correction (±)"} selected={reason === r} onPress={() => setReason(r)} />
          ))}
        </View>
        <TextField
          label={reason === "adjustment" ? "Change (use − to reduce)" : "Quantity"}
          keyboardType={reason === "adjustment" ? "numbers-and-punctuation" : "number-pad"}
          value={qty}
          onChangeText={setQty}
          autoFocus
          hint={product && change ? `New stock will be ${product.stock + change}` : undefined}
        />
        <TextField label="Note (optional)" placeholder="e.g. Supplier delivery #123" value={note} onChangeText={setNote} />
        <Button
          title="Update stock"
          disabled={!change}
          loading={adjust.isPending}
          onPress={() => product && adjust.mutate({ productId: product._id, change, reason, note: note.trim() || undefined }, { onSuccess: close })}
        />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.md, backgroundColor: colors.surface, borderRadius: radius.lg },
  thumb: { width: 48, height: 48, borderRadius: radius.sm },
  change: { width: 52, height: 40, borderRadius: radius.sm, alignItems: "center", justifyContent: "center" },
});
