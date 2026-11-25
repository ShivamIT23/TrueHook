import type { AdminUser } from "@/lib/types";

export const ADMIN_AUTH_TOKEN_KEY = "truehook_admin_token";
export const ADMIN_USER_KEY = "truehook_admin_user";

export function setAdminSession(token: string, admin: AdminUser): void {
  try {
    localStorage.setItem(ADMIN_AUTH_TOKEN_KEY, token);
    localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(admin));
  } catch {
    // In-memory fallback if storage blocked
  }
}

export function clearAdminSession(): void {
  try {
    localStorage.removeItem(ADMIN_AUTH_TOKEN_KEY);
    localStorage.removeItem(ADMIN_USER_KEY);
  } catch {
    // ignore
  }
}

export function getAdminToken(): string | null {
  try {
    return localStorage.getItem(ADMIN_AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getAdminSessionUser(): AdminUser | null {
  try {
    const raw = localStorage.getItem(ADMIN_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AdminUser;
  } catch {
    return null;
  }
}
