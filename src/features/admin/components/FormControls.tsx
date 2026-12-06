import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppText, SelectSheet } from "@/components/ui";
import { colors, radius, spacing } from "@/theme";

/* A field that opens a SelectSheet — looks like a TextField */
export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
  placeholder = "Select…",
  error,
}: {
  label: string;
  value?: T;
  options: { label: string; value: T; description?: string }[];
  onChange: (v: T) => void;
  placeholder?: string;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  return (
    <View style={{ marginBottom: spacing.lg }}>
      <AppText variant="smallBold" color={colors.textSecondary} style={{ marginBottom: spacing.xs + 2 }}>
        {label}
      </AppText>
      <Pressable onPress={() => setOpen(true)} style={[styles.field, error ? { borderColor: colors.danger } : null]}>
        <AppText style={{ flex: 1 }} color={current ? colors.text : colors.textMuted} numberOfLines={1}>
          {current?.label ?? placeholder}
        </AppText>
        <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
      </Pressable>
      {!!error && (
        <AppText variant="small" color={colors.danger} style={{ marginTop: spacing.xs }}>
          {error}
        </AppText>
      )}
      <SelectSheet visible={open} onClose={() => setOpen(false)} title={label} options={options} value={value} onSelect={onChange} />
    </View>
  );
}

/* Group heading inside long admin forms */
export function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="h3" style={{ marginBottom: spacing.md }}>
        {title}
      </AppText>
      {children}
    </View>
  );
}

/* Side-by-side fields */
export function FieldRow({ children }: { children: React.ReactNode }) {
  return <View style={{ flexDirection: "row", gap: spacing.md }}>{Array.isArray(children) ? children.map((c, i) => <View key={i} style={{ flex: 1 }}>{c}</View>) : children}</View>;
}

const styles = StyleSheet.create({
  field: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 50,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    paddingBottom: spacing.xs,
  },
});
