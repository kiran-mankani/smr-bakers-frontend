import { useState } from "react";
import { Pressable, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { AppText, Banner, Button, Screen, TextField, toast } from "@/components/ui";
import { AuthHeader } from "@/features/auth/components/AuthHeader";
import { OtpInput } from "@/features/auth/components/OtpInput";
import { useCountdown } from "@/features/auth/useCountdown";
import { useSendLoginCode, useVerifyLoginCode } from "@/features/auth/hooks";
import { getErrorMessage } from "@/api/client";
import { validators } from "@/utils/validation";
import { colors, spacing, layout } from "@/theme";

/* Step 2 of password-less sign-in: enter the emailed code.
   A brand-new customer is asked for their name and mobile number once, on this same screen;
   the code stays valid until then. On success the root guard routes home. */
export default function EmailCodeScreen() {
  const { email = "" } = useLocalSearchParams<{ email: string }>();
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string>();
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string>();
  const [needsName, setNeedsName] = useState(false);
  const verify = useVerifyLoginCode();
  const resend = useSendLoginCode();
  const timer = useCountdown(60);

  const submit = (code = otp) => {
    if (code.length !== 6) return;
    if (needsName) {
      const nErr = name.trim().length < 2 ? "Please enter your name (at least 2 letters)" : undefined;
      const pErr = !phone.trim() ? "Please enter your mobile number" : validators.phone(phone.trim());
      setNameError(nErr);
      setPhoneError(pErr);
      if (nErr || pErr) return;
    }
    verify.mutate(
      { email, otp: code, ...(needsName ? { name: name.trim(), phone: phone.replace(/[\s-]/g, "") } : {}) },
      { onSuccess: (data) => "needsName" in data && setNeedsName(true) }
    );
  };

  return (
    <Screen scroll card maxWidth={layout.formWidth}>
      <AuthHeader
        icon={needsName ? "person-add" : "mail-open"}
        title={needsName ? "Welcome to SMR Bakers" : "Check your email"}
        subtitle={needsName ? "One last step: tell us your name and mobile number for deliveries." : `Enter the 6-digit code we sent to ${email}. Can't find it? Check your Spam folder.`}
      />

      {!!verify.error && <Banner tone="danger" message={getErrorMessage(verify.error)} style={{ marginBottom: spacing.lg }} />}

      {needsName ? (
        <>
          <TextField
            label="Your name"
            icon="person-outline"
            placeholder="e.g. Ali Khan"
            autoCapitalize="words"
            autoComplete="name"
            autoFocus
            value={name}
            onChangeText={(t) => {
              setName(t);
              if (nameError) setNameError(undefined);
            }}
            error={nameError}
            maxLength={50}
            returnKeyType="next"
          />
          <TextField
            label="Mobile number"
            icon="call-outline"
            placeholder="03XXXXXXXXX"
            keyboardType="phone-pad"
            autoComplete="tel"
            value={phone}
            onChangeText={(t) => {
              setPhone(t);
              if (phoneError) setPhoneError(undefined);
            }}
            error={phoneError}
            maxLength={15}
            hint="Our rider will call this number about your orders"
            onSubmitEditing={() => submit()}
            returnKeyType="done"
          />
        </>
      ) : (
        <OtpInput
          value={otp}
          onChange={(v) => {
            setOtp(v);
            if (v.length === 6) submit(v);
          }}
        />
      )}

      <Button
        title={needsName ? "Finish & start shopping" : "Verify & continue"}
        size="lg"
        onPress={() => submit()}
        disabled={otp.length !== 6}
        loading={verify.isPending}
      />

      {!needsName && (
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
                    setOtp("");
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
      )}
    </Screen>
  );
}
