import { useState } from "react";
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppImage, AppText } from "@/components/ui";
import { useCategoryCover } from "@/features/catalog/hooks";
import { colors, radius, shadow, spacing } from "@/theme";
import type { Category } from "@/types/api";

/* Big picture card for Home: name on top, photo below — no prices */
export function CategoryCard({ category, onPress, width }: { category: Category; onPress: () => void; width: number }) {
  const cover = useCategoryCover(category);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open ${category.name}`}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
        styles.card,
        { width },
        shadow(hovered ? 3 : 1),
        hovered && styles.cardHover,
        pressed && { opacity: 0.9 },
      ]}
    >
      <AppText variant="smallBold" align="center" numberOfLines={2} style={styles.name}>
        {category.name}
      </AppText>
      <View style={styles.media}>
        {cover ? (
          <AppImage uri={cover} style={styles.image} contentFit="contain" />
        ) : (
          <Ionicons name="basket-outline" size={width * 0.3} color={colors.primary} />
        )}
      </View>
    </Pressable>
  );
}

/* Responsive grid: 3 columns on phones, more as the screen widens */
export function CategoryGrid({ categories, onOpen }: { categories: Category[]; onOpen: (c: Category) => void }) {
  const [width, setWidth] = useState(0);
  const gap = spacing.md;
  const columns = Math.max(3, Math.floor((width + gap) / (150 + gap)));
  const cardWidth = width ? Math.floor((width - gap * (columns - 1)) / columns) : 0;

  return (
    <View style={styles.grid} onLayout={(e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width))}>
      {cardWidth > 0 && categories.map((c) => <CategoryCard key={c._id} category={c} width={cardWidth} onPress={() => onOpen(c)} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  cardHover: { borderColor: "#D9CDB4", transform: [{ translateY: -2 }] },
  name: { minHeight: 34, textAlignVertical: "center" },
  media: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: radius.md,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  image: { width: "100%", height: "100%" },
});
