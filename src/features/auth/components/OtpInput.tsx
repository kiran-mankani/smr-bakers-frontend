import { useRef } from "react";
import { Pressable, StyleSheet, TextInput, View, type TextInputInstance } from "react-native";
import { AppText } from "@/components/ui";
import { colors, radius, spacing } from "@/theme";

/* 6 boxes backed by one hidden input — supports paste & SMS autofill */
export function OtpInput({ value, onChange, length = 6 }: { value: string; onChange: (v: string) => void; length?: number }) {
  const ref = useRef<TextInputInstance>(null);
  return (
    <Pressable onPress={() => ref.current?.focus()} style={styles.row} accessibilityLabel="Verification code">
      {Array.from({ length }).map((_, i) => {
        const active = i === Math.min(value.length, length - 1);
        return (
          <View key={i} style={[styles.box, active && styles.active, !!value[i] && styles.filled]}>
            <AppText variant="h1">{value[i] ?? ""}</AppText>
          </View>
        );
      })}
      <TextInput
        ref={ref}
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, "").slice(0, length))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={length}
        autoFocus
        style={styles.hidden}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", gap: spacing.sm, marginBottom: spacing.xl },
  box: {
    flex: 1,
    aspectRatio: 0.85,
    maxWidth: 54,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  active: { borderColor: colors.primary, backgroundColor: colors.surface },
  filled: { backgroundColor: colors.surface },
  hidden: { position: "absolute", opacity: 0, width: 1, height: 1 },
});
