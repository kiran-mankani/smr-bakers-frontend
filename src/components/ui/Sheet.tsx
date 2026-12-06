import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius, spacing } from "@/theme";
import { AppText } from "./AppText";
import { Button } from "./Button";
import { TextField } from "./TextField";

/* Bottom sheet built on Modal — no extra native dependency */
export function Sheet({
  visible,
  onClose,
  title,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
          <View style={styles.handle} />
          {!!title && (
            <View style={styles.header}>
              <AppText variant="h2">{title}</AppText>
              <Pressable onPress={onClose} hitSlop={10} accessibilityLabel="Close">
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </Pressable>
            </View>
          )}
          <ScrollView keyboardShouldPersistTaps="handled" bounces={false}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/* Pick one option from a list */
export function SelectSheet<T extends string>({
  visible,
  onClose,
  title,
  options,
  value,
  onSelect,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  options: { label: string; value: T; description?: string }[];
  value?: T;
  onSelect: (value: T) => void;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value || "none"}
            onPress={() => {
              onSelect(o.value);
              onClose();
            }}
            style={({ pressed }) => [styles.option, pressed && { backgroundColor: colors.surfaceMuted }]}
          >
            <View style={{ flex: 1 }}>
              <AppText variant={selected ? "bodyBold" : "body"} color={selected ? colors.primary : colors.text}>
                {o.label}
              </AppText>
              {!!o.description && (
                <AppText variant="small" muted>
                  {o.description}
                </AppText>
              )}
            </View>
            {selected && <Ionicons name="checkmark-circle" size={22} color={colors.primary} />}
          </Pressable>
        );
      })}
    </Sheet>
  );
}

/* Cross-platform text prompt (Alert.prompt is iOS-only) */
export function PromptSheet({
  visible,
  onClose,
  title,
  message,
  placeholder,
  confirmLabel = "Submit",
  destructive,
  required,
  initialValue = "",
  multiline,
  loading,
  onSubmit,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  message?: string;
  placeholder?: string;
  confirmLabel?: string;
  destructive?: boolean;
  required?: boolean;
  initialValue?: string;
  multiline?: boolean;
  loading?: boolean;
  onSubmit: (value: string) => void;
}) {
  const [value, setValue] = useState(initialValue);
  // Reset the text each time the sheet opens (adjusting state during render, not in an effect)
  const [wasVisible, setWasVisible] = useState(visible);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setValue(initialValue);
  }

  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      <View style={{ paddingHorizontal: spacing.lg }}>
        {!!message && (
          <AppText muted style={{ marginBottom: spacing.md }}>
            {message}
          </AppText>
        )}
        <TextField value={value} onChangeText={setValue} placeholder={placeholder} multiline={multiline} autoFocus />
        <Button
          title={confirmLabel}
          variant={destructive ? "danger" : "primary"}
          disabled={required && !value.trim()}
          loading={loading}
          onPress={() => onSubmit(value.trim())}
        />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    maxHeight: "85%",
    paddingTop: spacing.sm,
    /* On tablets/desktop the sheet stays a comfortable width, centred */
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: spacing.sm,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    gap: spacing.md,
  },
});
