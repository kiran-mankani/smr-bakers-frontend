import { useEffect } from "react";
import { Platform, TurboModuleRegistry } from "react-native";
import { Button } from "@/components/ui";
import { GOOGLE_IOS_CLIENT_ID, GOOGLE_WEB_CLIENT_ID } from "@/config/env";

/* Native (Android / iOS) Google button.
   Uses @react-native-google-signin/google-signin, which contains native code:
   it works in a development / preview / production build, NOT in Expo Go.
   The web version lives in GoogleSignInButton.web.tsx. */

export interface GoogleSignInButtonProps {
  /** Called with the Google ID token (a JWT the backend verifies) */
  onIdToken: (idToken: string) => void;
  onError: (message: string) => void;
  loading?: boolean;
}

type GoogleSigninModule = typeof import("@react-native-google-signin/google-signin");

/* Loaded lazily so the auth screens still open in Expo Go, where the
   native module is missing and a top-level import would crash. */
let googleModule: GoogleSigninModule | null | undefined;
let configured = false;

const getGoogle = (): GoogleSigninModule | null => {
  if (googleModule === undefined) {
    // Check the native side first: in Expo Go "RNGoogleSignin" isn't in the
    // binary, and requiring the package there raises a red-screen error even
    // inside try/catch (Metro reports module init errors before rethrowing).
    if (!TurboModuleRegistry.get("RNGoogleSignin")) {
      googleModule = null;
      return null;
    }
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      googleModule = require("@react-native-google-signin/google-signin") as GoogleSigninModule;
    } catch {
      googleModule = null;
    }
  }
  if (googleModule && !configured) {
    googleModule.GoogleSignin.configure({
      webClientId: GOOGLE_WEB_CLIENT_ID, // makes Google return an idToken for our backend
      iosClientId: GOOGLE_IOS_CLIENT_ID || undefined,
      offlineAccess: false,
    });
    configured = true;
  }
  return googleModule;
};

export function GoogleSignInButton({ onIdToken, onError, loading }: GoogleSignInButtonProps) {
  useEffect(() => {
    getGoogle(); // configure early so the first tap is fast
  }, []);

  const signIn = async () => {
    const google = getGoogle();
    if (!google) {
      onError("Google sign-in needs a development or release build of the app (it is not available in Expo Go).");
      return;
    }
    const { GoogleSignin, isSuccessResponse, isErrorWithCode, statusCodes } = google;
    try {
      if (Platform.OS === "android") await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const response = await GoogleSignin.signIn();
      if (!isSuccessResponse(response)) return; // user closed the account picker

      const idToken = response.data.idToken;
      // Our own JWTs are the session; forget the Google session so the account
      // picker shows again next time (lets people switch accounts).
      GoogleSignin.signOut().catch(() => {});
      if (!idToken) {
        onError("Google did not return an ID token. Check the web client ID setup.");
        return;
      }
      onIdToken(idToken);
    } catch (err) {
      if (isErrorWithCode(err)) {
        if (err.code === statusCodes.SIGN_IN_CANCELLED || err.code === statusCodes.IN_PROGRESS) return;
        if (err.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
          onError("Google Play Services is missing or out of date on this device.");
          return;
        }
        // DEVELOPER_ERROR (code 10) almost always means the SHA-1 / package name
        // of this build is not registered on the Android OAuth client.
        if (String(err.code) === "10" || /DEVELOPER_ERROR/i.test(String(err.code))) {
          onError("Google sign-in is not set up for this build (check the Android SHA-1 fingerprint).");
          return;
        }
      }
      onError("Google sign-in failed. Please try again.");
    }
  };

  return <Button title="Continue with Google" variant="outline" size="lg" icon="logo-google" onPress={signIn} loading={loading} />;
}
