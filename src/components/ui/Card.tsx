import { Pressable, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { colors, radius, shadow, spacing } from "@/theme";

interface CardProps extends ViewProps {
  onPress?: () => void;
  padded?: boolean;
  elevated?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Card({ onPress, padded = true, elevated = true, style, children, ...rest }: CardProps) {
  const base = [styles.card, padded && styles.padded, elevated ? shadow(1) : styles.flat, style];
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
          ...base,
          hovered && [styles.hover, shadow(2)],
          pressed && { opacity: 0.92 },
        ]}
        {...rest}
      >
        {children}
      </Pressable>
    );
  }
  return (
    <View style={base} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  padded: { padding: spacing.lg },
  flat: {},
  hover: { borderColor: "#D9CDB4" },
});
