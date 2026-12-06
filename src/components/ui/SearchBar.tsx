import { Pressable, StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius, spacing, typography } from "@/theme";
import { AppText } from "./AppText";

interface Props extends Omit<TextInputProps, "style"> {
  value?: string;
  onChangeText?: (v: string) => void;
  /* Render as a tappable fake input (e.g. on Home → opens search screen) */
  onPressFake?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function SearchBar({ value, onChangeText, onPressFake, placeholder = "Search products", style, ...rest }: Props) {
  if (onPressFake) {
    return (
      <Pressable
        onPress={onPressFake}
        style={({ hovered }: { pressed: boolean; hovered?: boolean }) => [styles.bar, hovered && { borderColor: "#D9CDB4" }, style]}
        accessibilityRole="search"
      >
        <Ionicons name="search" size={18} color={colors.primary} />
        <AppText color={colors.textMuted} numberOfLines={1} style={{ flex: 1 }}>
          {placeholder}
        </AppText>
      </Pressable>
    );
  }
  return (
    <View style={[styles.bar, style]}>
      <Ionicons name="search" size={18} color={colors.primary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        returnKeyType="search"
        autoCorrect={false}
        style={styles.input}
        {...rest}
      />
      {!!value && (
        <Pressable onPress={() => onChangeText?.("")} hitSlop={10} accessibilityLabel="Clear search">
          <Ionicons name="close-circle" size={18} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    height: 48,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: { flex: 1, ...typography.body, color: colors.text, paddingVertical: 0, outlineStyle: "none" } as object,
});
