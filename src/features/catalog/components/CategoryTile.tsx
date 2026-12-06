import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppImage, AppText } from "@/components/ui";
import { colors, radius, spacing } from "@/theme";
import type { Category } from "@/types/api";

/* Pastel backgrounds cycle so the category grid feels lively */
export const TINTS =["#E8F5EE", "#FFF3E0", "#E0F2FE", "#FCE7F3", "#EDE9FE", "#FEF9C3", "#DCFCE7", "#FFE4E6"];

export function CategoryTile({
  category,
  index = 0,
  onPress,
  size = 72,
}: {
  category: Category;
  index?: number;
  onPress: () => void;
  size?: number;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.wrap, { width: size + 12 }, pressed && { opacity: 0.8 }]}>
      <View style={[styles.circle, { width: size, height: size, borderRadius: radius.lg, backgroundColor: TINTS[index % TINTS.length] }]}>
        {category.image ? (
          <AppImage uri={category.image} style={{ width: size * 0.72, height: size * 0.72 }} contentFit="contain" />
        ) : (
          <Ionicons name="basket-outline" size={size * 0.42} color={colors.primaryDark} />
        )}
      </View>
      <AppText variant="caption" align="center" numberOfLines={2} style={{ color: colors.text, fontWeight: "600" }}>
        {category.name}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", gap: spacing.xs + 2 },
  circle: { alignItems: "center", justifyContent: "center", overflow: "hidden" },
});
