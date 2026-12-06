import { useState } from "react";
import { Pressable, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { AppText, Banner, Button, Screen, toast } from "@/components/ui";
import { AuthHeader } from "@/features/auth/components/AuthHeader";
import { OtpInput } from "@/features/auth/components/OtpInput";
import { useCountdown } from "@/features/auth/useCountdown";
import { useResendOtp, useVerifyOtp } from "@/features/auth/hooks";
import { getErrorMessage } from "@/api/client";
import { colors, spacing, layout } from "@/theme";

export default function VerifyOtpScreen() {
  const { email = "" } = useLocalSearchParams<{ email: string }>();
  const [otp, setOtp] = useState("");
  const verify = useVerifyOtp();
  const resend = useResendOtp();
  const timer = useCountdown(60);

  const submit = (code = otp) => {
    if (code.length === 6) verify.mutate({ email, otp: code }); // session starts → guard routes home
  };

  return (
    <Screen scroll card maxWidth={layout.formWidth}>
      <AuthHeader icon="mail-open" title="Check your email" subtitle={`Enter the 6-digit code we sent to ${email}`} />

      {!!verify.error && <Banner tone="danger" message={getErrorMessage(verify.error)} style={{ marginBottom: spacing.lg }} />}

      <OtpInput
        value={otp}
        onChange={(v) => {
          setOtp(v);
          if (v.length === 6) submit(v);
        }}
      />

      <Button title="Verify & continue" size="lg" onPress={() => submit()} disabled={otp.length !== 6} loading={verify.isPending} />

      <View style={{ flexDirection: "row", justifyContent: "center", marginTop: spacing.xl, gap: 4 }}>
        <AppText muted>Didn’t get it?</AppText>
        {timer.left > 0 ? (
          <AppText variant="bodyBold" color={colors.textMuted}>
            Resend in {timer.label}
          </AppText>
        ) : (
          <Pressable
            hitSlop={8}
            disabled={resend.isPending}
            onPress={() =>
              resend.mutate(email, {
                onSuccess: () => {
                  toast.success("A new code is on its way");
                  timer.restart();
                },
                onError: (e) => toast.error(getErrorMessage(e)),
              })
            }
          >
            <AppText variant="bodyBold" color={colors.primary}>
              Resend code
            </AppText>
          </Pressable>
        )}
      </View>
    </Screen>
  );
}
