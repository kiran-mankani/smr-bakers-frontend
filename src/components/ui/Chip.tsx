import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance, type StyleProp, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius, shadow, spacing } from "@/theme";
import { AppText } from "./AppText";
import { SHOW_SCROLLBAR } from "@/hooks/useProductGrid";

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  count?: number;
  style?: StyleProp<ViewStyle>;
  /* Reports the chip's x position inside its row (used by ChipGroup) */
  onLayout?: (x: number) => void;
}

export function Chip({ label, selected, onPress, icon, count, style, onLayout }: ChipProps) {
  const fg = selected ? colors.textInverse : colors.textSecondary;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onLayout={onLayout ? (e) => onLayout(e.nativeEvent.layout.x) : undefined}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
        styles.chip,
        selected ? styles.selected : styles.idle,
        !selected && hovered && { borderColor: colors.primary },
        pressed && { opacity: 0.8 },
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={14} color={fg} />}
      <AppText variant="smallBold" color={fg}>
        {label}
        {count !== undefined ? ` (${count})` : ""}
      </AppText>
    </Pressable>
  );
}

/* Horizontally scrolling single-select chip row. Swipe on touch; on web (mouse)
   it also gets prev/next arrows and wheel-to-horizontal scrolling. The selected
   chip is scrolled into view, e.g. when a screen opens with a filter preset. */
export function ChipGroup<T extends string>({
  options,
  value,
  onChange,
  counts,
  contentStyle,
}: {
  options: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
  counts?: Partial<Record<T, number>>;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const chipX = useRef(new Map<string, number>());
  const scrollX = useRef(0);
  const [viewWidth, setViewWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const [offset, setOffset] = useState(0);

  const scrollTo = (x: number) => {
    const max = Math.max(0, contentWidth - viewWidth);
    scrollRef.current?.scrollTo({ x: Math.max(0, Math.min(max, x)), animated: true });
  };

  // Keep the selected chip visible
  useEffect(() => {
    const x = chipX.current.get(value);
    if (x !== undefined) scrollRef.current?.scrollTo({ x: Math.max(0, x - spacing.lg), animated: true });
  }, [value]);

  // Web: turn vertical mouse-wheel movement into horizontal scrolling
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const node = (scrollRef.current as unknown as { getScrollableNode?: () => HTMLElement })?.getScrollableNode?.();
    if (!node) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || node.scrollWidth <= node.clientWidth) return;
      e.preventDefault();
      node.scrollLeft += e.deltaY;
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, []);

  const showArrows = Platform.OS === "web" && contentWidth > viewWidth + 1;
  const canLeft = showArrows && offset > 4;
  const canRight = showArrows && offset < contentWidth - viewWidth - 4;

  return (
    <View onLayout={(e) => setViewWidth(e.nativeEvent.layout.width)}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={SHOW_SCROLLBAR}
        contentContainerStyle={[styles.group, contentStyle]}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={(w) => setContentWidth(w)}
        onScroll={(e) => {
          scrollX.current = e.nativeEvent.contentOffset.x;
          setOffset(e.nativeEvent.contentOffset.x);
        }}
        scrollEventThrottle={32}
      >
        {options.map((o) => (
          <Chip
            key={o.value || "all"}
            label={o.label}
            count={counts?.[o.value]}
            selected={o.value === value}
            onPress={() => onChange(o.value)}
            onLayout={(x) => {
              chipX.current.set(o.value, x);
              // First layout of the preselected chip: bring it into view
              if (o.value === value && x - spacing.lg > scrollX.current + viewWidth / 2) {
                scrollRef.current?.scrollTo({ x: x - spacing.lg, animated: false });
              }
            }}
          />
        ))}
      </ScrollView>

      {canLeft && (
        <Pressable onPress={() => scrollTo(offset - viewWidth * 0.7)} style={[styles.arrow, { left: spacing.xs }]} accessibilityLabel="Scroll left">
          <Ionicons name="chevron-back" size={18} color={colors.text} />
        </Pressable>
      )}
      {canRight && (
        <Pressable onPress={() => scrollTo(offset + viewWidth * 0.7)} style={[styles.arrow, { right: spacing.xs }]} accessibilityLabel="Scroll right">
          <Ionicons name="chevron-forward" size={18} color={colors.text} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 36,
    paddingHorizontal: spacing.md + 2,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  idle: { backgroundColor: colors.surface, borderColor: colors.border },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  group: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  arrow: {
    position: "absolute",
    top: "50%",
    marginTop: -16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    ...shadow(2),
  },
});
