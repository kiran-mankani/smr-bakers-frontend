import { useState } from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppText, Banner, Button, Card, Screen, TextField, confirm, toast } from "@/components/ui";
import { useDeleteAccount } from "@/features/account/hooks";
import { getErrorMessage } from "@/api/client";
import { colors, spacing } from "@/theme";

const CONFIRM_WORD = "DELETE";

const REMOVED = [
  "Your name, email, phone number and profile picture",
  "Saved delivery addresses",
  "Cart, wishlist and notifications",
  "Your product reviews",
];

/* Google Play requires users to be able to delete their account in the app.
   The server erases personal data; past orders stay as anonymous sales records. */
export default function DeleteAccountScreen() {
  const [password, setPassword] = useState("");
  const [typed, setTyped] = useState("");
  const remove = useDeleteAccount();
  const ready = typed.trim() === CONFIRM_WORD;

  const submit = () =>
    confirm({
      title: "Delete your account?",
      message: "This can't be undone. You will be signed out on all devices.",
      confirmText: "Delete account",
      destructive: true,
      icon: "trash-outline",
      onConfirm: () =>
        remove.mutate(
          { password: password || undefined, confirmation: CONFIRM_WORD },
          { onSuccess: (r) => toast.success(r.message) }
        ),
    });

  return (
    <Screen
      scroll
      footer={<Button title="Delete my account" variant="danger" icon="trash-outline" disabled={!ready} loading={remove.isPending} onPress={submit} />}
    >
      <Banner tone="danger" message="Deleting your account is permanent and can't be undone." style={{ marginBottom: spacing.lg }} />

      <Card style={{ marginBottom: spacing.lg, gap: spacing.sm }}>
        <AppText variant="bodyBold">What will be deleted</AppText>
        {REMOVED.map((line) => (
          <View key={line} style={{ flexDirection: "row", gap: spacing.sm, alignItems: "flex-start" }}>
            <Ionicons name="close-circle" size={18} color={colors.danger} style={{ marginTop: 1 }} />
            <AppText variant="small" style={{ flex: 1 }}>
              {line}
            </AppText>
          </View>
        ))}
        <AppText variant="small" muted style={{ marginTop: spacing.xs }}>
          Records of past orders are kept without your name or contact details, as the store needs them for its accounts.
        </AppText>
        <AppText variant="small" muted>
          Orders that are still on the way must be delivered or cancelled first.
        </AppText>
      </Card>

      {!!remove.error && <Banner tone="danger" message={getErrorMessage(remove.error)} style={{ marginBottom: spacing.lg }} />}

      <TextField
        label="Password"
        password
        value={password}
        onChangeText={setPassword}
        hint="Signed up with Google and never set a password? Leave this empty."
        autoComplete="current-password"
      />
      <TextField
        label={`Type ${CONFIRM_WORD} to confirm`}
        value={typed}
        onChangeText={setTyped}
        autoCapitalize="characters"
        autoCorrect={false}
        placeholder={CONFIRM_WORD}
      />
    </Screen>
  );
}
