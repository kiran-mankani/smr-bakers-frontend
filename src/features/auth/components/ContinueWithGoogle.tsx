import { useState } from "react";
import { View } from "react-native";
import { AppText, Banner, Divider } from "@/components/ui";
import { getErrorMessage } from "@/api/client";
import { GOOGLE_SIGN_IN_ENABLED } from "@/config/env";
import { useGoogleLogin } from "@/features/auth/hooks";
import { colors, spacing } from "@/theme";
import { GoogleSignInButton } from "./GoogleSignInButton";

/* "OR / Continue with Google" block shared by the login and signup screens.
   The same backend call signs in existing users and creates new ones.
   On success the root route guard swaps the auth stack for the home screen.
   Renders nothing when EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is not set. */
export function ContinueWithGoogle() {
  const google = useGoogleLogin();
  const [localError, setLocalError] = useState<string | null>(null);

  if (!GOOGLE_SIGN_IN_ENABLED) return null;

  const error = localError ?? (google.error ? getErrorMessage(google.error) : null);

  return (
    <View style={{ marginTop: spacing.xl }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.xl }}>
        <Divider style={{ flex: 1 }} />
        <AppText variant="caption" color={colors.textMuted}>
          OR
        </AppText>
        <Divider style={{ flex: 1 }} />
      </View>

      {!!error && <Banner tone="danger" message={error} style={{ marginBottom: spacing.lg }} />}

      <GoogleSignInButton
        loading={google.isPending}
        onError={setLocalError}
        onIdToken={(idToken) => {
          setLocalError(null);
          google.mutate(idToken);
        }}
      />
    </View>
  );
}
