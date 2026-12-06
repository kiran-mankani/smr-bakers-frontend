import { useEffect, useState } from "react";
import { ActivityIndicator, Animated, StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius, spacing } from "@/theme";
import { getErrorMessage } from "@/api/client";
import { useProductGrid } from "@/hooks/useProductGrid";
import { AppText } from "./AppText";
import { Button } from "./Button";

/* Loading / empty / error states used across every screen */

export function LoadingView({ label }: { label?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
      {!!label && (
        <AppText muted style={{ marginTop: spacing.md }}>
          {label}
        </AppText>
      )}
    </View>
  );
}

export function EmptyState({
  icon = "file-tray-outline",
  title,
  message,
  actionLabel,
  onAction,
  compact,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}) {
  return (
    <View style={[styles.center, compact && { flex: 0, paddingVertical: spacing.xxxl }]}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={36} color={colors.primary} />
      </View>
      <AppText variant="h2" align="center" style={{ marginTop: spacing.lg }}>
        {title}
      </AppText>
      {!!message && (
        <AppText muted align="center" style={styles.message}>
          {message}
        </AppText>
      )}
      {actionLabel && onAction && (
        <Button title={actionLabel} onPress={onAction} fullWidth={false} style={{ marginTop: spacing.xl, alignSelf: "center" }} />
      )}
    </View>
  );
}

export function ErrorView({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <EmptyState
      icon="cloud-offline-outline"
      title="Something went wrong"
      message={getErrorMessage(error)}
      actionLabel={onRetry ? "Try again" : undefined}
      onAction={onRetry}
    />
  );
}

/* Pulsing placeholder block */
export function Skeleton({
  width = "100%",
  height = 16,
  rounded = radius.sm,
  style,
}: {
  width?: DimensionValue;
  height?: DimensionValue;
  rounded?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const [opacity] = useState(() => new Animated.Value(0.5));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.5, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);
  return (
    <Animated.View style={[{ width, height, borderRadius: rounded, backgroundColor: "#E5E7EB", opacity }, style]} />
  );
}

/* Grid of product-card placeholders */
export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  const grid = useProductGrid({ padding: spacing.lg * 2, gap: spacing.md });
  return (
    <View style={styles.grid} onLayout={grid.onLayout}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={{ width: grid.cardWidth }}>
          <Skeleton height={130} rounded={radius.md} />
          <Skeleton height={14} width="85%" style={{ marginTop: spacing.sm }} />
          <Skeleton height={12} width="50%" style={{ marginTop: spacing.xs }} />
          <Skeleton height={18} width="40%" style={{ marginTop: spacing.sm }} />
        </View>
      ))}
    </View>
  );
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <View style={{ padding: spacing.lg, gap: spacing.md }}>
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} height={84} rounded={radius.lg} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xxl },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.accentSoft,
    borderWidth: 6,
    borderColor: colors.surface,
    boxShadow: "0 0 0 1px #E4D4B4",
    alignItems: "center",
    justifyContent: "center",
  },
  message: { marginTop: spacing.sm, maxWidth: 300 },
  grid: { flexDirection: "row", flexWrap: "wrap", padding: spacing.lg, gap: spacing.md },
});
