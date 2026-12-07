import { api } from "@/api/client";
import type { Session, User } from "@/types/api";

export interface SignupInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

/* Password-less sign-in: a new customer without a name gets `needsName` first */
export type LoginCodeResult = (Session & { isNewUser: boolean }) | { needsName: true };

export const authApi = {
  sendLoginCode: (email: string) => api.post<{ message: string }>("/auth/email/send-code", { email }),
  verifyLoginCode: (body: { email: string; otp: string; name?: string; phone?: string }) => api.post<LoginCodeResult>("/auth/email/verify-code", body),
  signup: (body: SignupInput) => api.post<{ user: User; message: string }>("/auth/signup", body),
  verifyOtp: (body: { email: string; otp: string }) => api.post<Session>("/auth/verify-otp", body),
  login: (body: { email: string; password: string }) => api.post<Session>("/auth/login", body),
  google: (idToken: string) => api.post<Session>("/auth/google", { idToken }),
  resendOtp: (email: string) => api.post<{ message: string }>("/auth/resend-otp", { email }),
  forgotPassword: (email: string) => api.post<{ message: string }>("/auth/forgot-password", { email }),
  resetPassword: (body: { email: string; otp: string; newPassword: string }) =>
    api.post<{ message: string }>("/auth/reset-password", body),
  logout: (body: { refreshToken?: string; deviceToken?: string }) => api.post<{ message: string }>("/auth/logout", body),
  logoutAll: () => api.post<{ message: string }>("/auth/logout-all"),
  me: () => api.get<User>("/users/me"),
};
