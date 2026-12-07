import { useState } from "react";
import { Pressable, View } from "react-native";
import { Link, router, useCanGoBack } from "expo-router";
import { AppText, Banner, Button, Screen, TextField } from "@/components/ui";
import { AuthHeader } from "@/features/auth/components/AuthHeader";
import { ContinueWithGoogle } from "@/features/auth/components/ContinueWithGoogle";
import { useSendLoginCode } from "@/features/auth/hooks";
import { getErrorMessage } from "@/api/client";
import { colors, spacing, layout } from "@/theme";
import { hasErrors, validate, validators, type Errors } from "@/utils/validation";

/* Customer sign-in without a password: type an email, get a 6-digit code.
   The same screen works for new and returning customers. */
export default function LoginScreen() {
  const canGoBack = useCanGoBack();
  const [form, setForm] = useState({ email: "" });
  const [errors, setErrors] = useState<Errors<typeof form>>({});
  const send = useSendLoginCode();

  const submit = () => {
    const e = validate(form, { email: [validators.required("Email"), validators.email] });
    setErrors(e);
    if (hasErrors(e)) return;
    const email = form.email.trim().toLowerCase();
    send.mutate(email, { onSuccess: () => router.push({ pathname: "/email-code", params: { email } }) });
  };

  return (
    <Screen scroll card maxWidth={layout.formWidth}>
      <AuthHeader icon="mail" title="Sign in or sign up" subtitle="Enter your email and we'll send you a 6-digit code. No password needed." />

      {!!send.error && <Banner tone="danger" message={getErrorMessage(send.error)} style={{ marginBottom: spacing.lg }} />}

      <TextField
        label="Email"
        icon="mail-outline"
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        value={form.email}
        onChangeText={(email) => setForm({ email })}
        error={errors.email}
        onSubmitEditing={submit}
        returnKeyType="send"
      />

      <Button title="Send me a code" size="lg" icon="paper-plane-outline" onPress={submit} loading={send.isPending} />

      <ContinueWithGoogle />

      {canGoBack && (
        <Button title="Continue browsing" variant="ghost" onPress={() => router.back()} style={{ marginTop: spacing.md }} />
      )}

      <View style={{ flexDirection: "row", justifyContent: "center", marginTop: spacing.xl, gap: 4 }}>
        <AppText variant="small" muted>
          Store staff?
        </AppText>
        <Link href="/staff-login" asChild>
          <Pressable hitSlop={8}>
            <AppText variant="smallBold" color={colors.primary}>
              Staff sign-in
            </AppText>
          </Pressable>
        </Link>
      </View>
    </Screen>
  );
}
