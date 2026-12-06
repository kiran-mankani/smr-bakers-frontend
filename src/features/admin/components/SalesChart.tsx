import { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { AppText } from "@/components/ui";
import { colors, spacing } from "@/theme";
import { formatCompactPrice, formatPrice } from "@/utils/format";
import type { SalesReport } from "@/types/api";

const CHART_HEIGHT = 140;
const MAX_BAR = 24;

/* Fill missing days so the x-axis is continuous */
const fillDays = (rows: SalesReport["rows"], days: number) => {
  const byDay = new Map(rows.map((r) => [r.period, r]));
  return Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return byDay.get(key) ?? { period: key, orders: 0, items: 0, sales: 0, paid: 0 };
  });
};

const shortDate = (period: string) => {
  const [, m, d] = period.split("-");
  return new Date(2000, Number(m) - 1, Number(d)).toLocaleDateString("en-PK", { day: "numeric", month: "short" });
};

/* Single-series column chart (plain Views). Tap a column to read its value;
   the latest day is selected by default. */
export function SalesChart({ report, days = 14 }: { report: SalesReport; days?: number }) {
  const data = useMemo(() => fillDays(report.rows, days), [report.rows, days]);
  const [selected, setSelected] = useState(data.length - 1);
  const max = Math.max(...data.map((d) => d.sales), 1);
  const total = data.reduce((s, d) => s + d.sales, 0);
  const point = data[selected] ?? data[data.length - 1];

  return (
    <View>
      <View style={styles.readout}>
        <View>
          <AppText variant="caption" color={colors.textMuted}>
            {shortDate(point.period)}
          </AppText>
          <AppText variant="h2">{formatPrice(point.sales)}</AppText>
          <AppText variant="small" muted>
            {point.orders} order{point.orders === 1 ? "" : "s"} · {point.items} items
          </AppText>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <AppText variant="caption" color={colors.textMuted}>
            Last {days} days
          </AppText>
          <AppText variant="bodyBold">{formatCompactPrice(total)}</AppText>
        </View>
      </View>

      <View style={styles.plot} accessibilityLabel={`Daily sales for the last ${days} days`}>
        {/* Recessive guide at the max value */}
        <View style={styles.guide}>
          <AppText variant="caption" color={colors.textMuted} style={styles.guideLabel}>
            {formatCompactPrice(max)}
          </AppText>
        </View>
        {data.map((d, i) => {
          const h = d.sales > 0 ? Math.max(4, (d.sales / max) * CHART_HEIGHT) : 2;
          const active = i === selected;
          return (
            <Pressable
              key={d.period}
              onPress={() => setSelected(i)}
              style={styles.slot}
              hitSlop={{ top: 20 }}
              accessibilityLabel={`${shortDate(d.period)}: ${formatPrice(d.sales)}`}
            >
              <View
                style={[
                  styles.bar,
                  {
                    height: h,
                    backgroundColor: d.sales > 0 ? colors.primary : colors.border,
                    opacity: active ? 1 : 0.55,
                  },
                ]}
              />
            </Pressable>
          );
        })}
      </View>
      <View style={styles.baseline} />
      <View style={styles.xAxis}>
        <AppText variant="caption" color={colors.textMuted}>
          {shortDate(data[0].period)}
        </AppText>
        <AppText variant="caption" color={colors.textMuted}>
          Today
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  readout: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: spacing.lg },
  plot: { height: CHART_HEIGHT, flexDirection: "row", alignItems: "flex-end", gap: 2 },
  guide: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    borderStyle: "dashed",
  },
  guideLabel: { position: "absolute", right: 0, top: -16 },
  slot: { flex: 1, height: "100%", justifyContent: "flex-end", alignItems: "center" },
  bar: {
    width: "70%",
    maxWidth: MAX_BAR,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  baseline: { height: 1, backgroundColor: colors.border },
  xAxis: { flexDirection: "row", justifyContent: "space-between", marginTop: spacing.xs },
});
