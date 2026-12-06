import { useState } from "react";
import { Pressable, View } from "react-native";
import { Link, router } from "expo-router";
import { AppText, Banner, Button, Screen, TextField } from "@/components/ui";
import { AuthHeader } from "@/features/auth/components/AuthHeader";
import { ContinueWithGoogle } from "@/features/auth/components/ContinueWithGoogle";
import { useLogin, useResendOtp } from "@/features/auth/hooks";
import { ApiError, getErrorMessage } from "@/api/client";
import { colors, spacing, layout } from "@/theme";
import { hasErrors, validate, validators, type Errors } from "@/utils/validation";

export default function LoginScreen() {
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
      <AuthHeader title="Welcome back" subtitle="Sign in to order fresh bakes & sweets, delivered to your door." />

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

      <ContinueWithGoogle />

      <View style={{ flexDirection: "row", justifyContent: "center", marginTop: spacing.xl, gap: 4 }}>
        <AppText muted>New here?</AppText>
        <Link href="/signup" asChild>
          <Pressable hitSlop={8}>
            <AppText variant="bodyBold" color={colors.primary}>
              Create an account
            </AppText>
          </Pressable>
        </Link>
      </View>

      {router.canGoBack() && (
        <Button title="Continue browsing" variant="ghost" onPress={() => router.back()} style={{ marginTop: spacing.md }} />
      )}
    </Screen>
  );
}
