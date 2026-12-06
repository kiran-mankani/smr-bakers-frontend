import { Modal, Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { create } from "zustand";
import { colors, radius, shadow, spacing } from "@/theme";
import { AppText } from "./AppText";
import { Button } from "./Button";

/* Global confirmation dialog: confirm({ title, onConfirm }) from anywhere.
   Works the same on web, iOS and Android (Alert.alert is a no-op on web). */

export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  onConfirm: () => void;
}

interface ConfirmState {
  options: ConfirmOptions | null;
  open: (options: ConfirmOptions) => void;
  close: () => void;
}

const useConfirmStore = create<ConfirmState>((set) => ({
  options: null,
  open: (options) => set({ options }),
  close: () => set({ options: null }),
}));

export const confirm = (options: ConfirmOptions) => useConfirmStore.getState().open(options);

export function ConfirmHost() {
  const { options, close } = useConfirmStore();
  if (!options) return null;

  const { title, message, confirmText = "Confirm", cancelText = "Cancel", destructive = true, icon, onConfirm } = options;
  const tone = destructive
    ? { fg: colors.danger, bg: colors.dangerSoft, icon: icon ?? "alert-circle-outline" }
    : { fg: colors.primary, bg: colors.primarySoft, icon: icon ?? "help-circle-outline" };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={close} statusBarTranslucent>
      <View style={styles.center}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Close" />
        <View style={[styles.card, shadow(3)]} accessibilityRole="alert">
          <View style={[styles.iconWrap, { backgroundColor: tone.bg }]}>
            <Ionicons name={tone.icon} size={28} color={tone.fg} />
          </View>
          <AppText variant="h2" style={styles.text}>
            {title}
          </AppText>
          {!!message && (
            <AppText muted style={styles.text}>
              {message}
            </AppText>
          )}
          <View style={styles.actions}>
            <Button title={cancelText} variant="outline" fullWidth={false} style={{ flex: 1 }} onPress={close} />
            <Button
              title={confirmText}
              variant={destructive ? "danger" : "primary"}
              fullWidth={false}
              style={{ flex: 1 }}
              onPress={() => {
                close();
                onConfirm();
              }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
  },
  card: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxl,
    alignItems: "center",
    gap: spacing.sm,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs,
  },
  text: { textAlign: "center" },
  actions: { flexDirection: "row", gap: spacing.md, alignSelf: "stretch", marginTop: spacing.lg },
});
