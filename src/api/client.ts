import axios, { create, isAxiosError, AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from "@/config/env";
import { toast } from "@/components/ui/Toast";
import { useAuthStore } from "@/store/authStore";
import type { ApiEnvelope } from "@/types/api";

/* =====================================================================
   HTTP client
   - attaches the access token
   - on 401 refreshes once (single-flight) and replays the request
   - unwraps the backend envelope { success, message, data } → data
   - normalises every failure into ApiError
   ===================================================================== */

export class ApiError extends Error {
  status: number;
  errors: { field?: string; message: string; code?: string; productId?: string }[];

  constructor(message: string, status = 0, errors: ApiError["errors"] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export const http = create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: { Accept: "application/json" },
});

http.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/* ---------------- Token refresh (one in flight at a time) ---------------- */

let refreshPromise: Promise<string | null> | null = null;

const refreshAccessToken = (): Promise<string | null> => {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const { refreshToken, setTokens, clearSession } = useAuthStore.getState();
    if (!refreshToken) return null;
    try {
      // Plain axios — must not go through the interceptors (would loop)
      const res = await axios.post<ApiEnvelope<{ accessToken: string; refreshToken: string }>>(
        `${API_BASE_URL}/auth/refresh`,
        { refreshToken },
        { timeout: REQUEST_TIMEOUT_MS }
      );
      const tokens = res.data.data;
      await setTokens(tokens);
      return tokens.accessToken;
    } catch (err) {
      // Only a rejected refresh token ends the session — not a network blip
      const status = (err as AxiosError).response?.status;
      if (status === 401 || status === 403 || status === 400) await clearSession();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

const NO_REFRESH_PATHS = ["/auth/login", "/auth/refresh", "/auth/verify-otp", "/auth/signup"];

http.interceptors.response.use(
  (res) => res,
  async (error: AxiosError<{ message?: string }>) => {
    const config = error.config as RetriableConfig | undefined;
    const status = error.response?.status;
    const skip = NO_REFRESH_PATHS.some((p) => config?.url?.startsWith(p));

    if (status === 401 && config && !config._retried && !skip) {
      config._retried = true;
      const newToken = await refreshAccessToken();
      if (newToken) {
        config.headers.Authorization = `Bearer ${newToken}`;
        return http(config);
      }
    }

    // Blocked account → end the session everywhere
    if (status === 403 && /blocked/i.test(error.response?.data?.message ?? "")) {
      const wasSignedIn = useAuthStore.getState().status === "authenticated";
      await useAuthStore.getState().clearSession();
      if (wasSignedIn) toast.error("Your account has been blocked. Please contact support.");
    }

    return Promise.reject(toApiError(error));
  }
);

export const toApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) return error;
  if (isAxiosError(error)) {
    const data = error.response?.data as Partial<ApiEnvelope<unknown>> & { errors?: ApiError["errors"] };
    if (error.response) {
      return new ApiError(data?.message || `Request failed (${error.response.status})`, error.response.status, data?.errors ?? []);
    }
    if (error.code === "ECONNABORTED") return new ApiError("The server took too long to respond. Please try again.");
    return new ApiError("Can't reach the server. Check your internet connection.");
  }
  return new ApiError(error instanceof Error ? error.message : "Something went wrong");
};

export const getErrorMessage = (error: unknown): string => toApiError(error).message;

/* ---------------- Typed helpers that return `data` ---------------- */

const unwrap = async <T>(promise: Promise<{ data: ApiEnvelope<T> }>): Promise<T> => (await promise).data.data;

export const api = {
  get: <T>(url: string, config?: AxiosRequestConfig) => unwrap<T>(http.get(url, config)),
  post: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) => unwrap<T>(http.post(url, body, config)),
  put: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) => unwrap<T>(http.put(url, body, config)),
  patch: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) => unwrap<T>(http.patch(url, body, config)),
  delete: <T>(url: string, config?: AxiosRequestConfig) => unwrap<T>(http.delete(url, config)),
};

/* Drop undefined/empty values so they don't end up in the query string */
export const cleanParams = (params: object = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));
