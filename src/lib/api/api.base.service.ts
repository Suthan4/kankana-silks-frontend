import { authModalStore } from "@/store/useAuthModalStore";
import axios, { AxiosError, AxiosInstance } from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const isAuthEndpoint = (url?: string): boolean =>
  Boolean(
    url &&
      [
        "/auth/login",
        "/auth/email-otp/send",
        "/auth/email-otp/verify",
        "/auth/customer/refresh-token",
        "/auth/register",
        "/auth/forgot-password",
        "/auth/reset-password",
      ].some((endpoint) => url.includes(endpoint)),
  );

export type UserRole = "SUPERADMIN" | "ADMIN" | "USER";
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
}

let refreshInFlight: Promise<void> | null = null;

export class BaseApiService {
  public api: AxiosInstance;
  private onAuthFailure: () => void;

  constructor(onAuthFailure: () => void) {
    this.onAuthFailure = onAuthFailure;
    this.api = axios.create({
      baseURL: API_BASE_URL,
      withCredentials: true,
      headers: { "Content-Type": "application/json" },
    });
    this.setupInterceptors();
  }

  private setupInterceptors() {
    this.api.interceptors.request.use((config) => {
      // Cookie authentication: never read or attach Authorization bearer tokens.
      config.withCredentials = true;
      if (config.headers) {
        delete (config.headers as any).Authorization;
        delete (config.headers as any).authorization;
      }
      return config;
    });

    this.api.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as (typeof error.config & {
          _cookieAuthRetry?: boolean;
        });
        if (
          error.response?.status !== 401 ||
          !originalRequest ||
          originalRequest._cookieAuthRetry ||
          isAuthEndpoint(originalRequest.url)
        ) {
          return Promise.reject(error);
        }

        // Anonymous storefront requests (cart/wishlist before sign-in, etc.)
        // must not trigger refresh attempts or force-open the sign-in modal.
        // /auth/me is the one bootstrap request allowed to try the HttpOnly
        // refresh cookie when the in-memory user state is initially empty.
        const hasAuthenticatedUser = Boolean(authModalStore.getState().user);
        const isSessionBootstrap = originalRequest.url?.includes("/auth/me");
        if (!hasAuthenticatedUser && !isSessionBootstrap) {
          return Promise.reject(error);
        }

        originalRequest._cookieAuthRetry = true;
        try {
          if (!refreshInFlight) {
            refreshInFlight = this.refreshSession().finally(() => {
              refreshInFlight = null;
            });
          }
          await refreshInFlight;
          return this.api(originalRequest);
        } catch (refreshError) {
          // A failed bootstrap refresh means this visitor is simply signed out.
          // Do not pop open the login modal on every anonymous page load.
          if (hasAuthenticatedUser) {
            this.clearAuthAndRedirect();
          }
          return Promise.reject(refreshError);
        }
      },
    );
  }

  private async refreshSession(): Promise<void> {
    // The refresh cookie is HttpOnly and sent automatically by the browser.
    // The backend rotates it and returns success without exposing either token.
    await axios.post(
      `${(API_BASE_URL || "").replace(/\/$/, "")}/auth/customer/refresh-token`,
      {},
      {
        withCredentials: true,
        timeout: 10_000,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  private clearAuthAndRedirect() {
    authModalStore.getState().logout();
    this.onAuthFailure();
  }

  async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone: string;
    termsAccepted: boolean;
  }) {
    return this.api.post("/auth/register", data);
  }

  async sendEmailOtp(email: string) {
    return this.api.post("/auth/email-otp/send", { email });
  }

  async verifyEmailOtp(email: string, otp: string, termsAccepted = false) {
    return this.api.post("/auth/email-otp/verify", { email, otp, termsAccepted });
  }

  async login(credentials: { email: string; password: string }) {
    return this.api.post("/auth/login", credentials);
  }

  async forgotPassword(credentials: { email: string }) {
    return this.api.post("/auth/forgot-password", credentials);
  }

  async logout() {
    try {
      return await this.api.post("/auth/logout");
    } finally {
      this.clearAuthAndRedirect();
    }
  }

  async getProfile() {
    return this.api.get("/auth/me");
  }

  async getCustomerProfile() {
    return this.api.get("/auth/customer/me");
  }

  async resetPassword(token: string, password: string) {
    return this.api.post("/auth/reset-password", { token, password });
  }

  async updateProfile(data: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    email?: string;
  }) {
    return this.api.put("/auth/profile", data);
  }

  async changePassword(data: {
    currentPassword: string;
    newPassword: string;
  }) {
    return this.api.put("/auth/change-password", data);
  }
}

export const authService = new BaseApiService(() => {
  authModalStore.getState().openModal();
});
