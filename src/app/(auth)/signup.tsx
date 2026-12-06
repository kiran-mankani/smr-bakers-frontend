import { useState } from "react";
import { Pressable, View } from "react-native";
import { Link, router } from "expo-router";
import { AppText, Banner, Button, Screen, TextField } from "@/components/ui";
import { AuthHeader } from "@/features/auth/components/AuthHeader";
import { ContinueWithGoogle } from "@/features/auth/components/ContinueWithGoogle";
import { useSignup } from "@/features/auth/hooks";
import { getErrorMessage } from "@/api/client";
import { colors, spacing, layout } from "@/theme";
import { hasErrors, passwordStrength, validate, validators, type Errors } from "@/utils/validation";

const STRENGTH = [
  { label: "Too weak", color: colors.danger },
  { label: "Weak", color: colors.danger },
  { label: "Fair", color: colors.warning },
  { label: "Good", color: colors.info },
  { label: "Strong", color: colors.success },
];

export default function SignupScreen() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [errors, setErrors] = useState<Errors<typeof form>>({});
  const signup = useSignup();
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const strength = passwordStrength(form.password);

  const submit = () => {
    const e = validate(form, {
      name: [validators.required("Name"), (v: string) => (v.trim().length < 2 ? "Name is too short" : undefined)],
      email: [validators.required("Email"), validators.email],
      phone: [validators.phone],
      password: [validators.required("Password"), validators.strongPassword],
    });
    setErrors(e);
    if (hasErrors(e)) return;

    const email = form.email.trim().toLowerCase();
    signup.mutate(
      { name: form.name.trim(), email, password: form.password, phone: form.phone.trim() || undefined },
      { onSuccess: () => router.push({ pathname: "/verify-otp", params: { email } }) }
    );
  };

  return (
    <Screen scroll card maxWidth={layout.formWidth}>
      <AuthHeader icon="person-add" title="Create account" subtitle="It takes less than a minute. We'll email you a code to verify." />

      {!!signup.error && <Banner tone="danger" message={getErrorMessage(signup.error)} style={{ marginBottom: spacing.lg }} />}

      <TextField label="Full name" icon="person-outline" placeholder="Ali Khan" autoComplete="name" value={form.name} onChangeText={set("name")} error={errors.name} />
      <TextField
        label="Email"
        icon="mail-outline"
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        value={form.email}
        onChangeText={set("email")}
        error={errors.email}
      />
      <TextField
        label="Mobile number (optional)"
        icon="call-outline"
        placeholder="03XXXXXXXXX"
        keyboardType="phone-pad"
        autoComplete="tel"
        value={form.phone}
        onChangeText={set("phone")}
        error={errors.phone}
      />
      <TextField
        label="Password"
        icon="lock-closed-outline"
        placeholder="Create a strong password"
        password
        autoComplete="new-password"
        value={form.password}
        onChangeText={set("password")}
        error={errors.password}
        hint="8+ characters with upper & lower case, a number and a symbol"
      />
      {form.password.length > 0 && (
        <View style={{ marginTop: -spacing.sm, marginBottom: spacing.lg }}>
          <View style={{ flexDirection: "row", gap: 4 }}>
            {[0, 1, 2, 3].map((i) => (
              <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i < strength ? STRENGTH[strength].color : colors.border }} />
            ))}
          </View>
          <AppText variant="caption" color={STRENGTH[strength].color} style={{ marginTop: 4 }}>
            {STRENGTH[strength].label}
          </AppText>
        </View>
      )}

      <Button title="Create account" size="lg" onPress={submit} loading={signup.isPending} />

      <ContinueWithGoogle />

      <View style={{ flexDirection: "row", justifyContent: "center", marginTop: spacing.xl, gap: 4 }}>
        <AppText muted>Already have an account?</AppText>
        <Link href="/login" asChild>
          <Pressable hitSlop={8}>
            <AppText variant="bodyBold" color={colors.primary}>
              Sign in
            </AppText>
          </Pressable>
        </Link>
      </View>
    </Screen>
  );
}
