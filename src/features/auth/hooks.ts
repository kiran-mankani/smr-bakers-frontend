import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/api/queryClient";
import { ApiError } from "@/api/client";
import { useAuthStore } from "@/store/authStore";
import { secureStorage, STORAGE_KEYS } from "@/utils/storage";
import { registerForPushNotifications } from "@/features/notifications/push";
import { authApi, type SignupInput } from "./api";
import type { Session } from "@/types/api";

/* Called once on app start: restore tokens and load the profile */
export const bootstrapSession = async () => {
  const store = useAuthStore.getState();
  const tokens = await store.loadStoredTokens();
  if (!tokens) return store.markGuest();
  try {
    // A stale access token is refreshed transparently by the http client
    const user = await authApi.me();
    useAuthStore.setState({ user, status: "authenticated" });
    registerForPushNotifications().catch(() => {});
  } catch (err) {
    // Offline? keep the tokens and let the user retry; otherwise sign out
    if (err instanceof ApiError && err.status === 0) {
      useAuthStore.setState({ status: "guest" });
    } else {
      await store.clearSession();
    }
  }
};

const startSession = async (session: Session) => {
  queryClient.clear();
  await useAuthStore.getState().setSession(session);
  registerForPushNotifications().catch(() => {});
};

export const useLogin = () =>
  useMutation({
    mutationFn: authApi.login,
    onSuccess: startSession,
  });

/* "Continue with Google": the screen gets a Google ID token, the backend
   verifies it and signs the user in (creating the account on first use). */
export const useGoogleLogin = () =>
  useMutation({
    mutationFn: authApi.google,
    onSuccess: startSession,
  });

/* Customer sign-in with an emailed code (no password) */
export const useSendLoginCode = () => useMutation({ mutationFn: authApi.sendLoginCode });

export const useVerifyLoginCode = () =>
  useMutation({
    mutationFn: authApi.verifyLoginCode,
    onSuccess: async (data) => {
      if ("accessToken" in data) await startSession(data);
    },
  });

export const useSignup = () => useMutation({ mutationFn: (body: SignupInput) => authApi.signup(body) });

export const useVerifyOtp = () =>
  useMutation({
    mutationFn: authApi.verifyOtp,
    onSuccess: startSession,
  });

export const useResendOtp = () => useMutation({ mutationFn: authApi.resendOtp });
export const useForgotPassword = () => useMutation({ mutationFn: authApi.forgotPassword });
export const useResetPassword = () => useMutation({ mutationFn: authApi.resetPassword });

export const logout = async ({ allDevices = false } = {}) => {
  const { refreshToken, clearSession } = useAuthStore.getState();
  const deviceToken = (await secureStorage.get(STORAGE_KEYS.pushToken)) ?? undefined;
  try {
    if (allDevices) await authApi.logoutAll();
    await authApi.logout({ refreshToken: refreshToken ?? undefined, deviceToken });
  } catch {
    /* logging out locally is what matters */
  }
  await clearSession();
  queryClient.clear();
};

export const useLogout = () => useMutation({ mutationFn: logout });
