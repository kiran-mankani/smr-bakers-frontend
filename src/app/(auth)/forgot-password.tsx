import { useState } from "react";
import { router } from "expo-router";
import { Banner, Button, Screen, TextField } from "@/components/ui";
import { AuthHeader } from "@/features/auth/components/AuthHeader";
import { useForgotPassword } from "@/features/auth/hooks";
import { getErrorMessage } from "@/api/client";
import { spacing, layout } from "@/theme";
import { validators } from "@/utils/validation";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const forgot = useForgotPassword();

  const submit = () => {
    const e = validators.required("Email")(email) ?? validators.email(email);
    setError(e);
    if (e) return;
    const normalized = email.trim().toLowerCase();
    forgot.mutate(normalized, {
      onSuccess: () => router.push({ pathname: "/reset-password", params: { email: normalized } }),
    });
  };

  return (
    <Screen scroll card maxWidth={layout.formWidth}>
      <AuthHeader icon="key" title="Forgot password?" subtitle="Enter your account email and we'll send you a code to reset it." />
      {!!forgot.error && <Banner tone="danger" message={getErrorMessage(forgot.error)} style={{ marginBottom: spacing.lg }} />}
      <TextField
        label="Email"
        icon="mail-outline"
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
        error={error}
        onSubmitEditing={submit}
      />
      <Button title="Send reset code" size="lg" onPress={submit} loading={forgot.isPending} />
    </Screen>
  );
}
