import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { AppText, Banner, Button, Screen, TextField, toast } from "@/components/ui";
import { AuthHeader } from "@/features/auth/components/AuthHeader";
import { OtpInput } from "@/features/auth/components/OtpInput";
import { useResetPassword } from "@/features/auth/hooks";
import { getErrorMessage } from "@/api/client";
import { colors, spacing, layout } from "@/theme";
import { validators } from "@/utils/validation";

export default function ResetPasswordScreen() {
  const { email = "" } = useLocalSearchParams<{ email: string }>();
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const reset = useResetPassword();

  const submit = () => {
    const e = {
      password: validators.strongPassword(password),
      confirm: confirm !== password ? "Passwords don't match" : undefined,
    };
    setErrors(e);
    if (e.password || e.confirm || otp.length !== 6) return;
    reset.mutate(
      { email, otp, newPassword: password },
      {
        onSuccess: (r) => {
          toast.success(r.message);
          router.dismissTo("/staff-login");
        },
      }
    );
  };

  return (
    <Screen scroll card maxWidth={layout.formWidth}>
      <AuthHeader icon="shield-checkmark" title="Reset password" subtitle={`Enter the code sent to ${email} and choose a new password.`} />
      {!!reset.error && <Banner tone="danger" message={getErrorMessage(reset.error)} style={{ marginBottom: spacing.lg }} />}

      <AppText variant="smallBold" color={colors.textSecondary} style={{ marginBottom: spacing.sm }}>
        Reset code
      </AppText>
      <OtpInput value={otp} onChange={setOtp} />

      <TextField label="New password" icon="lock-closed-outline" password value={password} onChangeText={setPassword} error={errors.password} autoComplete="new-password" />
      <TextField label="Confirm password" icon="lock-closed-outline" password value={confirm} onChangeText={setConfirm} error={errors.confirm} />

      <Button title="Update password" size="lg" onPress={submit} disabled={otp.length !== 6} loading={reset.isPending} />
    </Screen>
  );
}
