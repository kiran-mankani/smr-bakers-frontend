import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, View, type HostInstance } from "react-native";
import { GOOGLE_WEB_CLIENT_ID } from "@/config/env";
import { colors } from "@/theme";
import type { GoogleSignInButtonProps } from "./GoogleSignInButton";

/* Web Google button, rendered by Google Identity Services (GIS).
   GIS draws the official button into our <div> and hands back an ID token
   (`credential`), the same kind of JWT the native library returns. */

interface GsiCredentialResponse {
  credential?: string;
}
interface GsiId {
  initialize(options: {
    client_id: string;
    callback: (response: GsiCredentialResponse) => void;
    ux_mode?: "popup" | "redirect";
    auto_select?: boolean;
  }): void;
  renderButton(parent: HTMLElement, options: Record<string, string | number>): void;
}
declare global {
  interface Window {
    google?: { accounts: { id: GsiId } };
  }
}

const GSI_SRC = "https://accounts.google.com/gsi/client";
let gsiLoader: Promise<void> | null = null;

const loadGsi = () =>
  (gsiLoader ??= new Promise<void>((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve();
    const script = document.createElement("script");
    script.src = GSI_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gsiLoader = null; // allow a retry on the next mount
      reject(new Error("Failed to load Google Identity Services"));
    };
    document.head.appendChild(script);
  }));

export function GoogleSignInButton({ onIdToken, onError, loading }: GoogleSignInButtonProps) {
  const containerRef = useRef<HostInstance>(null);
  const [width, setWidth] = useState(0);

  // Keep the latest callbacks without re-rendering the Google button
  const onIdTokenRef = useRef(onIdToken);
  const onErrorRef = useRef(onError);
  useEffect(() => {
    onIdTokenRef.current = onIdToken;
    onErrorRef.current = onError;
  });

  useEffect(() => {
    if (!width) return;
    let cancelled = false;
    loadGsi()
      .then(() => {
        const el = containerRef.current as unknown as HTMLElement | null;
        const gsi = window.google?.accounts.id;
        if (cancelled || !el || !gsi) return;
        gsi.initialize({
          client_id: GOOGLE_WEB_CLIENT_ID,
          ux_mode: "popup",
          auto_select: false,
          callback: ({ credential }) =>
            credential ? onIdTokenRef.current(credential) : onErrorRef.current("Google sign-in failed. Please try again."),
        });
        gsi.renderButton(el, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "pill",
          logo_alignment: "center",
          width: Math.max(200, Math.min(400, Math.round(width))), // GIS limits: 200-400 px
        });
      })
      .catch(() => {
        if (!cancelled) onErrorRef.current("Couldn't load Google sign-in. Check your internet connection.");
      });
    return () => {
      cancelled = true;
    };
  }, [width]);

  return (
    <View style={{ alignItems: "center", justifyContent: "center", minHeight: 44 }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {loading && <ActivityIndicator color={colors.primary} />}
      <View ref={containerRef} style={loading ? { display: "none" } : undefined} />
    </View>
  );
}
