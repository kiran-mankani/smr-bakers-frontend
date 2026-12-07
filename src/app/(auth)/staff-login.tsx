import { useState } from "react";
import { Pressable } from "react-native";
import { Link, router, useCanGoBack } from "expo-router";
import { AppText, Banner, Button, Screen, TextField } from "@/components/ui";
import { AuthHeader } from "@/features/auth/components/AuthHeader";
import { useLogin, useResendOtp } from "@/features/auth/hooks";
import { ApiError, getErrorMessage } from "@/api/client";
import { colors, spacing, layout } from "@/theme";
import { hasErrors, validate, validators, type Errors } from "@/utils/validation";

/* Email + password sign-in for staff (admin) accounts */
export default function StaffLoginScreen() {
  const canGoBack = useCanGoBack();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Errors<typeof form>>({});
  const login = useLogin();
  const resend = useResendOtp();

  const needsVerification = login.error instanceof ApiError && /verify your email/i.test(login.error.message);

  const submit = () => {
    const e = validate(form, {
      email: [validators.required("Email"), validators.email],
      password: [validators.required("Password")],
    });
    setErrors(e);
    if (hasErrors(e)) return;
    // On success the root guard swaps the auth stack for the right home screen
    login.mutate({ email: form.email.trim().toLowerCase(), password: form.password });
  };

  const goVerify = () => {
    const email = form.email.trim().toLowerCase();
    resend.mutate(email, { onSettled: () => router.push({ pathname: "/verify-otp", params: { email } }) });
  };

  return (
    <Screen scroll card maxWidth={layout.formWidth}>
      <AuthHeader icon="shield-checkmark" title="Staff sign-in" subtitle="For store staff. Customers sign in with an email code instead." />

      {!!login.error && (
        <Banner
          tone={needsVerification ? "warning" : "danger"}
          message={getErrorMessage(login.error)}
          style={{ marginBottom: spacing.lg }}
        />
      )}
      {needsVerification && (
        <Button title="Verify my email" variant="secondary" onPress={goVerify} loading={resend.isPending} style={{ marginBottom: spacing.lg }} />
      )}

      <TextField
        label="Email"
        icon="mail-outline"
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        value={form.email}
        onChangeText={(email) => setForm((f) => ({ ...f, email }))}
        error={errors.email}
      />
      <TextField
        label="Password"
        icon="lock-closed-outline"
        placeholder="Your password"
        password
        autoComplete="password"
        value={form.password}
        onChangeText={(password) => setForm((f) => ({ ...f, password }))}
        error={errors.password}
        onSubmitEditing={submit}
        returnKeyType="go"
      />

      <Link href="/forgot-password" asChild>
        <Pressable style={{ alignSelf: "flex-end", marginBottom: spacing.xl }} hitSlop={8}>
          <AppText variant="smallBold" color={colors.primary}>
            Forgot password?
          </AppText>
        </Pressable>
      </Link>

      <Button title="Sign in" size="lg" onPress={submit} loading={login.isPending} />


      {canGoBack && (
        <Button title="Continue browsing" variant="ghost" onPress={() => router.back()} style={{ marginTop: spacing.md }} />
      )}
    </Screen>
  );
}
